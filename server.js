const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// 靜態文件服務 (提供 html, css, js)
app.use(express.static(path.join(__dirname)));

// API 代理路由
app.get('/api/quote', async (req, res) => {
    try {
        const { symbol, range, interval } = req.query;
        if (!symbol) return res.status(400).json({ error: 'Symbol is required' });

        const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=${interval || '5m'}&range=${range || '1d'}`;
        
        const response = await axios.get(yahooUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Proxy Error:', error.message);
        res.status(500).json({ error: 'Failed to fetch data from Yahoo Finance' });
    }
});

// 任何其他路由返回首頁
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'stock.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
