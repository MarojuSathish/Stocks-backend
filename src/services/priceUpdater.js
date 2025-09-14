const pool = require('../config/db');

// Example stock list)
const STOCKS = ['RELIANCE', 'TCS', 'INFOSYS', 'HDFCBANK', 'WIPRO'];

// Function to generate a random price
function getRandomPrice() {
  return (Math.random() * (4000 - 200) + 200).toFixed(2);
}

async function updatePrices() {
  try {
    for (const symbol of STOCKS) {
      const price = getRandomPrice();

      // Insert or update the price
      await pool.execute(
        `INSERT INTO stock_prices (stock_symbol, price_inr, updated_at)
         VALUES (?, ?, NOW())
         ON DUPLICATE KEY UPDATE price_inr = VALUES(price_inr), updated_at = NOW()`,
        [symbol, price]
      );

      console.log(`[PriceUpdater] Updated ${symbol}: ₹${price}`);
    }
  } catch (err) {
    console.error('[PriceUpdater] Error updating prices:', err);
  }
}

// Run every hour
function startPriceUpdater() {
  console.log('[PriceUpdater] Service started. Updating every 1 hour...');
  updatePrices(); // run immediately on start
  setInterval(updatePrices, 60 * 60 * 1000); // 1 hour interval
}

module.exports = { startPriceUpdater };
