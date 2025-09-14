const db = require('../config/db');

// Mock stock price retrieval
async function getStockPrice(stockSymbol) {
    const query = `SELECT price_inr FROM stock_prices WHERE stock_symbol = ?`;
    const [rows] = await db.execute(query, [stockSymbol]);
    if (rows.length > 0) return parseFloat(rows[0].price_inr);

    // If no price found, return random mock price
    return (Math.random() * 5000 + 100).toFixed(2);
}

module.exports = { getStockPrice };
