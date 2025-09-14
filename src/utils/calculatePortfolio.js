const { getStockPrice } = require('../models/StockPrice');
const db = require('../config/db');

async function getCurrentPortfolio(userId) {
    const query = `
        SELECT stock_symbol, SUM(quantity) AS total_quantity
        FROM rewards
        WHERE user_id = ?
        GROUP BY stock_symbol
    `;
    const [rows] = await db.execute(query, [userId]);
    
    const portfolio = [];
    for (const row of rows) {
        const price = await getStockPrice(row.stock_symbol);
        portfolio.push({
            stockSymbol: row.stock_symbol,
            quantity: parseFloat(row.total_quantity),
            currentValueINR: parseFloat((row.total_quantity * price).toFixed(2))
        });
    }
    return portfolio;
}

module.exports = { getCurrentPortfolio };
