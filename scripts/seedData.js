
require('dotenv').config({ path: '../.env' });
const db = require('../src/config/db');

async function seedData() {
    try {
        // Clear existing data
        await db.execute('DELETE FROM ledger_entries');
        await db.execute('DELETE FROM rewards');
        await db.execute('DELETE FROM stock_prices');
        await db.query('DELETE FROM users');

        // Insert stock prices
        const stocks = [
            { symbol: 'RELIANCE', price: 2500.75 },
            { symbol: 'TCS', price: 3300.50 },
            { symbol: 'INFY', price: 1800.25 }
        ];

        for (const s of stocks) {
            await db.execute(
                'INSERT INTO stock_prices (stock_symbol, price_inr, updated_at) VALUES (?, ?, NOW())',
                [s.symbol, s.price]
            );
        }

        // Insert rewards
        const rewards = [
            { userId: 101, stockSymbol: 'RELIANCE', quantity: 5.25, timestamp: '2025-09-12 10:15:00', transactionId: 'txn_101_rel' },
            { userId: 101, stockSymbol: 'TCS', quantity: 2.5, timestamp: '2025-09-12 11:30:00', transactionId: 'txn_101_tcs' },
            { userId: 102, stockSymbol: 'INFY', quantity: 10, timestamp: '2025-09-11 09:00:00', transactionId: 'txn_102_infy' }
        ];

        for (const r of rewards) {
            await db.execute(
                'INSERT INTO rewards (user_id, stock_symbol, quantity, rewarded_at, transaction_id) VALUES (?, ?, ?, ?, ?)',
                [r.userId, r.stockSymbol, r.quantity, r.timestamp, r.transactionId]
            );
        }

        console.log('Seed data inserted successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding data:', err);
        process.exit(1);
    }
}

seedData();
