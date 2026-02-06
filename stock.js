// 實際市場代碼配置
const MARKETS = {
    tw: [
        { id: '^TWII', name: '加權指數' },
        { id: '^TWOII', name: '櫃買指數' }
    ],
    us: [
        { id: '^DJI', name: '道瓊工業' },
        { id: '^IXIC', name: '納斯達克' },
        { id: '^GSPC', name: 'S&P 500' }
    ]
};

// 當前狀態
let currentMarket = 'tw';
let currentIndexId = MARKETS.tw[0].id;
let currentRange = '1d'; // '1d' or '5d'
let stockData = {}; // 緩存數據: { symbol: { ...quoteInfo, history1d: [], labels1d: [], history5d: [], labels5d: [] } }
let chartInstance = null;
let updateTimer = null;

// CORS Proxy 設定
// 如果是本地檔案開啟 (file://)，使用 corsproxy.io
// 如果是伺服器開啟 (http://)，使用自建的 /api/quote
const isLocalFile = window.location.protocol === 'file:';
const API_BASE = isLocalFile ? 'https://corsproxy.io/?' : '/api/quote';

// 初始化
async function init() {
    // 綁定切換市場事件
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            currentMarket = e.target.dataset.market;
            currentIndexId = MARKETS[currentMarket][0].id;
            
            // 切換時立即更新
            refreshAll();
        });
    });

    // 綁定切換時間範圍事件
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            currentRange = e.target.dataset.range;
            await updateChartWithRange();
        });
    });

    // 初始載入
    await refreshAll();
    
    // 設定定時刷新 (每 60 秒)
    updateTimer = setInterval(refreshAll, 60000);
}

// 刷新所有數據 (主要刷新 1D Quote 和 1D Chart，5D 只有在 active 時才刷)
async function refreshAll() {
    // 更新時間顯示
    document.getElementById('updateTime').innerText = '更新中...';

    // 平行抓取當前市場的所有指數 (基本 Quote + 1D History)
    const targets = MARKETS[currentMarket];
    await Promise.all(targets.map(t => fetchQuoteAnd1D(t.id, t.name)));

    // 如果當前是 5D，也要確保抓到 5D 數據
    if (currentRange === '5d') {
        await fetch5DHistory(currentIndexId);
    }

    renderSidebar();
    renderDetail();
    initChart();

    document.getElementById('updateTime').innerText = new Date().toLocaleTimeString();
}

// 更新圖表 (切換 Range 時)
async function updateChartWithRange() {
    if (currentRange === '5d') {
        // 檢查是否有 5D 數據，沒有則抓取
        if (!stockData[currentIndexId] || !stockData[currentIndexId].history5d) {
            document.getElementById('updateTime').innerText = '載入歷史數據...';
            await fetch5DHistory(currentIndexId);
            document.getElementById('updateTime').innerText = new Date().toLocaleTimeString();
        }
    }
    initChart();
}

// 抓取 Quote + 1D Chart
async function fetchQuoteAnd1D(symbol, name) {
    let url;
    if (isLocalFile) {
        url = `${API_BASE}${encodeURIComponent(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=5m&range=1d`)}`;
    } else {
        url = `${API_BASE}?symbol=${symbol}&interval=5m&range=1d`;
    }

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Network error');
        const json = await res.json();
        const result = json.chart.result[0];
        
        const meta = result.meta;
        const quote = result.indicators.quote[0];
        const timestamps = result.timestamp || [];
        const prices = quote.close || [];

        // 整理 1D History
        const validHistory = [];
        const validLabels = [];
        prices.forEach((p, i) => {
            if (p != null) {
                validHistory.push(p);
                const date = new Date(timestamps[i] * 1000);
                validLabels.push(date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0'));
            }
        });

        // 整理 Quote
        const currentPrice = meta.regularMarketPrice;
        const prevClose = meta.chartPreviousClose;
        const change = currentPrice - prevClose;
        const changePercent = (change / prevClose) * 100;

        // 更新 stockData (保留可能已存在的 history5d)
        if (!stockData[symbol]) stockData[symbol] = {};
        
        Object.assign(stockData[symbol], {
            id: symbol,
            name: name,
            current: currentPrice,
            prevClose: prevClose,
            open: meta.regularMarketOpen,
            high: meta.regularMarketDayHigh,
            low: meta.regularMarketDayLow,
            volume: meta.regularMarketVolume,
            change: change,
            changePercent: changePercent,
            history1d: validHistory,
            labels1d: validLabels,
            lastUpdate: new Date(meta.regularMarketTime * 1000)
        });

    } catch (err) {
        console.error(`Fetch 1D error for ${symbol}:`, err);
    }
}

// 抓取 5D Chart
async function fetch5DHistory(symbol) {
    let url;
    if (isLocalFile) {
        url = `${API_BASE}${encodeURIComponent(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=15m&range=5d`)}`;
    } else {
        url = `${API_BASE}?symbol=${symbol}&interval=15m&range=5d`;
    }

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Network error');
        const json = await res.json();
        const result = json.chart.result[0];
        const timestamps = result.timestamp || [];
        const prices = result.indicators.quote[0].close || [];

        const validHistory = [];
        const validLabels = [];
        
        prices.forEach((p, i) => {
            if (p != null) {
                validHistory.push(p);
                const date = new Date(timestamps[i] * 1000);
                // 5D 標籤顯示 月/日 HH:mm
                const label = `${(date.getMonth()+1)}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
                validLabels.push(label);
            }
        });

        if (!stockData[symbol]) stockData[symbol] = {};
        stockData[symbol].history5d = validHistory;
        stockData[symbol].labels5d = validLabels;

    } catch (err) {
        console.error(`Fetch 5D error for ${symbol}:`, err);
    }
}

// 渲染左側列表
function renderSidebar() {
    const listEl = document.getElementById('indexList');
    listEl.innerHTML = '';
    
    MARKETS[currentMarket].forEach(index => {
        const data = stockData[index.id];
        if (!data) return;

        const colorClass = data.change >= 0 ? 'text-up' : 'text-down';
        const sign = data.change >= 0 ? '▲' : '▼';

        const card = document.createElement('div');
        card.className = `index-card ${index.id === currentIndexId ? 'active' : ''}`;
        card.onclick = async () => {
            currentIndexId = index.id;
            renderSidebar();
            renderDetail();
            // 如果當前是 5D，切換指數時也需要抓取該指數的 5D 數據
            if (currentRange === '5d') {
                await updateChartWithRange();
            } else {
                initChart();
            }
        };

        card.innerHTML = `
            <span class="card-title">${data.name}</span>
            <span class="card-price ${colorClass}">${data.current.toFixed(2)}</span>
            <span class="card-change ${colorClass}">
                ${sign} ${Math.abs(data.change).toFixed(2)} (${Math.abs(data.changePercent).toFixed(2)}%)
            </span>
        `;
        listEl.appendChild(card);
    });
}

// 渲染右側詳細
function renderDetail() {
    const data = stockData[currentIndexId];
    if (!data) return;

    const colorClass = data.change >= 0 ? 'text-up' : 'text-down';
    const sign = data.change >= 0 ? '▲' : '▼';

    const priceEl = document.getElementById('currentPrice');
    priceEl.innerText = data.current.toFixed(2);
    priceEl.className = `price-large ${colorClass}`;

    const changeEl = document.getElementById('priceChange');
    changeEl.innerText = `${sign} ${Math.abs(data.change).toFixed(2)}`;
    changeEl.className = `change-val ${colorClass}`;

    const percentEl = document.getElementById('priceChangePercent');
    percentEl.innerText = `(${Math.abs(data.changePercent).toFixed(2)}%)`;
    percentEl.className = `change-percent ${colorClass}`;

    document.getElementById('volume').innerText = formatVolume(data.volume);
    document.getElementById('prevClose').innerText = (data.prevClose || 0).toFixed(2);
    document.getElementById('openPrice').innerText = (data.open || 0).toFixed(2);
    document.getElementById('highPrice').innerText = (data.high || 0).toFixed(2);
    document.getElementById('lowPrice').innerText = (data.low || 0).toFixed(2);
}

function formatVolume(vol) {
    if (!vol) return '--';
    if (vol > 100000000) return (vol / 100000000).toFixed(2) + ' 億';
    if (vol > 10000) return (vol / 10000).toFixed(2) + ' 萬';
    return vol.toLocaleString();
}

// Chart.js
function initChart() {
    const ctx = document.getElementById('stockChart').getContext('2d');
    if (chartInstance) {
        chartInstance.destroy();
    }

    const data = stockData[currentIndexId];
    if (!data) return;

    // 根據 currentRange 選擇數據
    let history, labels;
    if (currentRange === '5d' && data.history5d) {
        history = data.history5d;
        labels = data.labels5d;
    } else {
        // 預設或 fallback 使用 1D
        history = data.history1d || [];
        labels = data.labels1d || [];
    }

    if (history.length === 0) return;

    const isUp = data.change >= 0;
    const color = isUp ? '#eb4d4b' : '#2ecc71';

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: data.name,
                data: history,
                borderColor: color,
                backgroundColor: color + '10',
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                fill: true,
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index',
            },
            plugins: {
                legend: { display: false },
                tooltip: { 
                    enabled: true,
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: { 
                    display: true,
                    grid: { display: false },
                    ticks: { maxTicksLimit: 6 }
                },
                y: {
                    position: 'right',
                    grid: { color: '#f0f0f0' }
                }
            }
        }
    });
}

// 啟動
init();