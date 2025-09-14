
const express = require('express');
const morgan = require('morgan');
require('dotenv').config();

// Import routes
const rewardRoutes = require('./src/routes/rewardRoutes'); 
const statsRoutes = require('./src/routes/statsRoutes');   
const { startPriceUpdater } = require('./src/services/priceUpdater');

const app = express();
app.use(express.json());
app.use(morgan('dev'));

// API routes
app.use('/api/rewards', rewardRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/', (req, res) => res.send('🚀 Stocky API Running'));

// Start price updater service
startPriceUpdater();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
