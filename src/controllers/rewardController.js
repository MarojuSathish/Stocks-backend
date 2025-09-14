
const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.giveReward = async (req, res) => {
  const { userId, stockSymbol, shares } = req.body;

  if (!userId || !stockSymbol || !shares) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const conn = await pool.getConnection();
  await conn.beginTransaction();

  try {
    const transactionId = uuidv4();

    // Insert reward
    const [rewardResult] = await conn.execute(
      `INSERT INTO rewards (user_id, stock_symbol, quantity, transaction_id)
       VALUES (?, ?, ?, ?)`,
      [userId, stockSymbol, shares, transactionId]
    );

    const rewardId = rewardResult.insertId;

    // Insert ledger entries
    await conn.execute(
      `INSERT INTO ledger_entries (reward_id, entry_type, stock_symbol, quantity, amount_inr)
       VALUES (?, 'STOCK_PURCHASE', ?, ?, 0)`,
      [rewardId, stockSymbol, shares]
    );

    await conn.execute(
      `INSERT INTO ledger_entries (reward_id, entry_type, amount_inr)
       VALUES (?, 'CASH_OUTFLOW', 100)`, 
      [rewardId]
    );

    await conn.execute(
      `INSERT INTO ledger_entries (reward_id, entry_type, amount_inr)
       VALUES (?, 'BROKERAGE', 5)`,
      [rewardId]
    );

    await conn.commit();
    conn.release();

    res.json({ message: 'Reward recorded successfully', transactionId });
  } catch (err) {
    await conn.rollback();
    conn.release();
    console.error('Reward error:', err);
    res.status(500).json({ error: 'Failed to record reward' });
  }
};

// GET /today-stocks/:userId
exports.getTodayStocks = async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await pool.execute(
      `SELECT stock_symbol, SUM(quantity) as total_shares
       FROM rewards
       WHERE user_id = ? AND DATE(created_at) = CURDATE()
       GROUP BY stock_symbol`,
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error('Today Stocks error:', err);
    res.status(500).json({ error: 'Failed to fetch today\'s stocks' });
  }
};


// GET /historical-inr/:userId
exports.getHistoricalInr = async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await pool.execute(
      `SELECT r.created_at, r.stock_symbol, r.quantity, sp.price_inr,
              (r.quantity * sp.price_inr) as value_inr
       FROM rewards r
       JOIN stock_prices sp
         ON r.stock_symbol = sp.stock_symbol
         AND DATE(r.created_at) = DATE(sp.fetched_at)
       WHERE r.user_id = ?
       ORDER BY r.created_at`,
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error('Historical INR error:', err);
    res.status(500).json({ error: 'Failed to fetch historical INR values' });
  }
};


// GET /stats/:userId
exports.getStats = async (req, res) => {
  const { userId } = req.params;

  try {
    // Total shares today
    const [todayShares] = await pool.execute(
      `SELECT SUM(quantity) as total_shares_today
       FROM rewards
       WHERE user_id = ? AND DATE(created_at) = CURDATE()`,
      [userId]
    );

    // Total portfolio value
    const [portfolio] = await pool.execute(
      `SELECT r.stock_symbol, SUM(r.quantity) as total_shares,
              sp.price_inr, (SUM(r.quantity) * sp.price_inr) as value_inr
       FROM rewards r
       JOIN stock_prices sp ON r.stock_symbol = sp.stock_symbol
       WHERE r.user_id = ?
       GROUP BY r.stock_symbol`,
      [userId]
    );

    const totalPortfolioValue = portfolio.reduce(
      (sum, stock) => sum + Number(stock.value_inr),
      0
    );

    res.json({
      total_shares_today: todayShares[0].total_shares_today || 0,
      total_portfolio_value_inr: totalPortfolioValue,
      portfolio
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};


// GET /portfolio/:userId
exports.getPortfolio = async (req, res) => {
  const { userId } = req.params;

  try {
    const [portfolio] = await pool.execute(
      `SELECT r.stock_symbol, SUM(r.quantity) as total_shares,
              sp.price_inr, (SUM(r.quantity) * sp.price_inr) as value_inr
       FROM rewards r
       JOIN stock_prices sp ON r.stock_symbol = sp.stock_symbol
       WHERE r.user_id = ?
       GROUP BY r.stock_symbol`,
      [userId]
    );

    res.json(portfolio);
  } catch (err) {
    console.error('Portfolio error:', err);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
};
