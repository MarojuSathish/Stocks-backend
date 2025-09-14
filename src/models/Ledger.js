const db = require('../config/db');

async function createLedgerEntry(userId, accountType, stockSymbol, quantity, amount, entryType, transactionId) {
    const query = `
        INSERT INTO ledger_entries (user_id, account_type, stock_symbol, quantity, amount, entry_type, created_at, related_transaction_id)
        VALUES (?, ?, ?, ?, ?, ?, NOW(), ?)
    `;
    await db.execute(query, [userId, accountType, stockSymbol, quantity, amount, entryType, transactionId]);
}

module.exports = { createLedgerEntry };
