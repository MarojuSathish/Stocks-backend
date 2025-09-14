const pool = require('../config/db');


exports.getTodayStocks = async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await pool.execute(
      `SELECT stock_symbol, quantity, rewarded_at
       FROM rewards
       WHERE user_id = ? AND DATE(rewarded_at) = CURDATE()`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Today stocks error:', err);
    res.status(500).json({ error: 'Failed to fetch today stocks' });
  }
};

// GET /historical-inr/:userId
exports.getHistoricalInr = async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await pool.execute(
      `SELECT DATE(r.rewarded_at) AS reward_date,
              SUM(r.quantity * sp.price_inr) AS total_value_inr
       FROM rewards r
       JOIN stock_prices sp
         ON sp.stock_symbol = r.stock_symbol
       WHERE r.user_id = ? AND DATE(r.rewarded_at) < CURDATE()
       GROUP BY DATE(r.rewarded_at)
       ORDER BY reward_date DESC`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Historical INR error:', err);
    res.status(500).json({ error: 'Failed to fetch historical INR' });
  }
};

// GET /stats/:userId
exports.getStats = async (req, res) => {
  const { userId } = req.params;
  try {
    // Total shares rewarded today
    const [todayRows] = await pool.execute(
      `SELECT stock_symbol, SUM(quantity) AS total_quantity
       FROM rewards
       WHERE user_id = ? AND DATE(rewarded_at) = CURDATE()
       GROUP BY stock_symbol`,
      [userId]
    );

    // Current portfolio value
    const [portfolioRows] = await pool.execute(
      `SELECT r.stock_symbol,
              SUM(r.quantity) AS total_quantity,
              sp.price_inr,
              SUM(r.quantity) * sp.price_inr AS value_inr
       FROM rewards r
       JOIN stock_prices sp ON r.stock_symbol = sp.stock_symbol
       WHERE r.user_id = ?
       GROUP BY r.stock_symbol, sp.price_inr`,
      [userId]
    );

    const totalValue = portfolioRows.reduce((sum, row) => sum + Number(row.value_inr), 0);

    res.json({
      today: todayRows,
      currentPortfolioValue: totalValue,
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

// BONUS: GET /portfolio/:userId
exports.getPortfolio = async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await pool.execute(
      `SELECT r.stock_symbol,
              SUM(r.quantity) AS total_quantity,
              sp.price_inr,
              SUM(r.quantity) * sp.price_inr AS value_inr
       FROM rewards r
       JOIN stock_prices sp ON r.stock_symbol = sp.stock_symbol
       WHERE r.user_id = ?
       GROUP BY r.stock_symbol, sp.price_inr`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Portfolio error:', err);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
};
