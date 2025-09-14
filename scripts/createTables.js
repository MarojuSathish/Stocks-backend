const pool = require('../config/db');

async function createTables() {
  try {
    // Users table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Rewards table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS rewards (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        stock_symbol VARCHAR(20) NOT NULL,
        quantity DECIMAL(18,6) NOT NULL,
        transaction_id VARCHAR(100) UNIQUE NOT NULL,
        rewarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Ledger entries
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ledger_entries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        reward_id INT NOT NULL,
        entry_type ENUM('STOCK_PURCHASE','CASH_OUTFLOW','BROKERAGE','STT','GST') NOT NULL,
        stock_symbol VARCHAR(20),
        quantity DECIMAL(18,6),
        amount_inr DECIMAL(18,4),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE
      )
    `);

    // Stock prices
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS stock_prices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        stock_symbol VARCHAR(20) NOT NULL,
        price_inr DECIMAL(18,4) NOT NULL,
        fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Tables created successfully!');
    process.exit(0);
  } catch (err) {
    console.error(' Error creating tables:', err);
    process.exit(1);
  }
}

createTables();