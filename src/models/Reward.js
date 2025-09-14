const db = require('../config/db');

async function createReward(userId, stockSymbol, quantity, rewardedAt, transactionId) {
    const query = `
        INSERT INTO rewards (user_id, stock_symbol, quantity, rewarded_at, transaction_id)
        VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(query, [userId, stockSymbol, quantity, rewardedAt, transactionId]);
    return result.insertId;
}

module.exports = { createReward };
