const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Crop = require('../models/Crop');

// @route   GET /api/crops
// @desc    Get all crops for logged in user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const crops = await Crop.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: crops.length,
            data: { crops }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching crops',
            error: error.message
        });
    }
});

// @route   GET /api/crops/:id
// @desc    Get single crop by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const crop = await Crop.findById(req.params.id);

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        // Check ownership
        if (crop.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this crop'
            });
        }

        res.json({
            success: true,
            data: { crop }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching crop',
            error: error.message
        });
    }
});

// @route   POST /api/crops
// @desc    Create a new crop
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const cropData = {
            ...req.body,
            user: req.user.id
        };

        const crop = await Crop.create(cropData);

        res.status(201).json({
            success: true,
            message: 'Crop created successfully',
            data: { crop }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating crop',
            error: error.message
        });
    }
});

// @route   PUT /api/crops/:id
// @desc    Update a crop
// @access  Private
router.put('/:id', protect, async (req, res) => {
    try {
        let crop = await Crop.findById(req.params.id);

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        // Check ownership
        if (crop.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this crop'
            });
        }

        crop = await Crop.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Crop updated successfully',
            data: { crop }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating crop',
            error: error.message
        });
    }
});

// @route   DELETE /api/crops/:id
// @desc    Delete a crop
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const crop = await Crop.findById(req.params.id);

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        // Check ownership
        if (crop.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this crop'
            });
        }

        await crop.deleteOne();

        res.json({
            success: true,
            message: 'Crop deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting crop',
            error: error.message
        });
    }
});

// @route   GET /api/crops/stats/summary
// @desc    Get crop statistics for dashboard
// @access  Private
router.get('/stats/summary', protect, async (req, res) => {
    try {
        const crops = await Crop.find({ user: req.user.id });

        const stats = {
            totalCrops: crops.length,
            activeCrops: crops.filter(c => c.status === 'growing').length,
            harvestedCrops: crops.filter(c => c.status === 'harvested').length,
            totalArea: crops.reduce((sum, c) => sum + c.area, 0),
            totalRevenue: crops.reduce((sum, c) => sum + c.revenue, 0),
            totalExpenses: crops.reduce((sum, c) => sum + c.totalExpenses, 0)
        };

        stats.totalProfit = stats.totalRevenue - stats.totalExpenses;

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching crop statistics',
            error: error.message
        });
    }
});

module.exports = router;
