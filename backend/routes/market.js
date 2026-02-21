const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const MarketPrice = require('../models/MarketPrice');

// @route   GET /api/market/prices
// @desc    Get market prices with filters
// @access  Public
router.get('/prices', async (req, res) => {
    try {
        const { crop, state, startDate, endDate, limit = 100 } = req.query;

        const query = {};
        if (crop) query.cropName = new RegExp(crop, 'i');
        if (state) query.state = new RegExp(state, 'i');
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const prices = await MarketPrice.find(query)
            .sort({ date: -1 })
            .limit(parseInt(limit));

        res.json({
            success: true,
            count: prices.length,
            data: { prices }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching market prices',
            error: error.message
        });
    }
});

// @route   GET /api/market/prices/:crop
// @desc    Get price history for a specific crop
// @access  Public
router.get('/prices/:crop', async (req, res) => {
    try {
        const { crop } = req.params;
        const { days = 90 } = req.query;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const prices = await MarketPrice.find({
            cropName: new RegExp(crop, 'i'),
            date: { $gte: startDate }
        }).sort({ date: 1 });

        // Calculate statistics
        const modalPrices = prices.map(p => p.price.modal);
        const stats = {
            current: modalPrices[modalPrices.length - 1],
            average: modalPrices.reduce((a, b) => a + b, 0) / modalPrices.length,
            min: Math.min(...modalPrices),
            max: Math.max(...modalPrices),
            trend: modalPrices[modalPrices.length - 1] > modalPrices[0] ? 'up' : 'down'
        };

        res.json({
            success: true,
            data: { prices, stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching price history',
            error: error.message
        });
    }
});

// @route   POST /api/market/prices/predict
// @desc    Get AI price prediction for crop
// @access  Private
router.post('/prices/predict', protect, async (req, res) => {
    try {
        const { cropName, weeks = 8 } = req.body;

        // Get historical data
        const historicalPrices = await MarketPrice.find({
            cropName: new RegExp(cropName, 'i')
        })
        .sort({ date: -1 })
        .limit(60);

        if (historicalPrices.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No historical data found for this crop'
            });
        }

        // Mock LSTM prediction (in production, call actual AI model)
        const latestPrice = historicalPrices[0].price.modal;
        const predictions = [];
        
        for (let i = 1; i <= weeks; i++) {
            const date = new Date();
            date.setDate(date.getDate() + (i * 7));
            
            // Simple trend-based prediction (replace with actual LSTM model)
            const randomFactor = 1 + (Math.random() * 0.1 - 0.05);
            const trendFactor = 1 + (i * 0.02);
            const predictedPrice = Math.round(latestPrice * trendFactor * randomFactor);
            
            predictions.push({
                week: i,
                date: date.toISOString().split('T')[0],
                predictedPrice,
                confidence: Math.max(85 - (i * 2), 70),
                confidenceInterval: {
                    lower: Math.round(predictedPrice * 0.95),
                    upper: Math.round(predictedPrice * 1.05)
                }
            });
        }

        res.json({
            success: true,
            data: {
                cropName,
                currentPrice: latestPrice,
                predictions,
                model: 'LSTM',
                lastUpdated: new Date()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating price prediction',
            error: error.message
        });
    }
});

// @route   POST /api/market/prices
// @desc    Add new market price (Admin only)
// @access  Private/Admin
router.post('/prices', protect, async (req, res) => {
    try {
        // In production, add admin role check
        const price = await MarketPrice.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Market price added successfully',
            data: { price }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error adding market price',
            error: error.message
        });
    }
});

// @route   GET /api/market/crops
// @desc    Get list of available crops
// @access  Public
router.get('/crops', async (req, res) => {
    try {
        const crops = await MarketPrice.distinct('cropName');

        res.json({
            success: true,
            count: crops.length,
            data: { crops: crops.sort() }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching crops list',
            error: error.message
        });
    }
});

module.exports = router;
