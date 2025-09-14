
const express = require('express');
const {
  getTodayStocks,
  getHistoricalInr,
  getStats,
  getPortfolio,
} = require('../controllers/statsController');

const router = express.Router();

router.get('/today-stocks/:userId', getTodayStocks);
router.get('/historical-inr/:userId', getHistoricalInr);
router.get('/stats/:userId', getStats);
router.get('/portfolio/:userId', getPortfolio);

module.exports = router;
