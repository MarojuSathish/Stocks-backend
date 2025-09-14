const express = require('express');
const router = express.Router();
const { giveReward, getTodayStocks, getHistoricalInr, getStats, getPortfolio } = require('../controllers/rewardController');

router.post('/reward', giveReward);
router.get('/today-stocks/:userId', getTodayStocks);
router.get('/historical-inr/:userId', getHistoricalInr);
router.get('/stats/:userId', getStats);
router.get('/portfolio/:userId', getPortfolio);

module.exports = router;
