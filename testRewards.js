const axios = require('axios');
const BASE_URL = 'http://localhost:5000';

async function runTest() {
  try {
    //  Reward user 101 with 3 shares of RELIANCE
    let res = await axios.post(`${BASE_URL}/rewards/reward`, {
      userId: 101,
      stockSymbol: 'RELIANCE',
      shares: 3
    });
    console.log('Reward Response:', res.data);

    // Reward user 101 with 2 shares of TCS
    res = await axios.post(`${BASE_URL}/rewards/reward`, {
      userId: 101,
      stockSymbol: 'TCS',
      shares: 2
    });
    console.log('Reward Response:', res.data);

    // Fetch today’s stock rewards
    res = await axios.get(`${BASE_URL}/stats/today-stocks/101`);
    console.log('Today Stocks:', res.data);

    //  Fetch historical INR value
    res = await axios.get(`${BASE_URL}/stats/historical-inr/101`);
    console.log('Historical INR:', res.data);

    // Fetch stats (total shares today + portfolio value)
    res = await axios.get(`${BASE_URL}/stats/101`);
    console.log('Stats:', res.data);

    // Fetch portfolio (current holdings with INR value)
    res = await axios.get(`${BASE_URL}/stats/portfolio/101`);
    console.log('Portfolio:', res.data);

  } catch (err) {
    console.error('Test failed:', err.response ? err.response.data : err.message);
  }
}

runTest();
