const Reward = require('../models/Reward');
const Ledger = require('../models/Ledger');
const { getStockPrice } = require('../models/StockPrice');

async function rewardUser({ userId, stockSymbol, quantity, timestamp, transactionId }) {
    //Insert reward
    const rewardId = await Reward.createReward(userId, stockSymbol, quantity, timestamp, transactionId);

    // Calculate stock cost (mock price)
    const price = await getStockPrice(stockSymbol);
    const totalAmount = quantity * price;

    //Insert ledger entries
    await Ledger.createLedgerEntry(userId, 'stock', stockSymbol, quantity, null, 'debit', transactionId);
    await Ledger.createLedgerEntry(userId, 'cash', null, null, totalAmount, 'credit', transactionId);
    await Ledger.createLedgerEntry(userId, 'fees', null, null, totalAmount * 0.01, 'debit', transactionId); // Example 1% fees

    return rewardId;
}

module.exports = { rewardUser };
