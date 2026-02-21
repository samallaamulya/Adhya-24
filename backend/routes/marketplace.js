const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const MarketplaceListing = require('../models/MarketplaceListing');

// @route   GET /api/marketplace/listings
// @desc    Get all marketplace listings with filters
// @access  Public
router.get('/listings', async (req, res) => {
    try {
        const { crop, state, district, quality, minPrice, maxPrice, status = 'active', page = 1, limit = 20 } = req.query;

        const query = { status };
        if (crop) query.cropName = new RegExp(crop, 'i');
        if (state) query['location.state'] = new RegExp(state, 'i');
        if (district) query['location.district'] = new RegExp(district, 'i');
        if (quality) query.quality = quality;
        if (minPrice || maxPrice) {
            query.pricePerUnit = {};
            if (minPrice) query.pricePerUnit.$gte = parseFloat(minPrice);
            if (maxPrice) query.pricePerUnit.$lte = parseFloat(maxPrice);
        }

        const listings = await MarketplaceListing.find(query)
            .populate('seller', 'name phone location')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await MarketplaceListing.countDocuments(query);

        res.json({
            success: true,
            count: listings.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: { listings }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching listings',
            error: error.message
        });
    }
});

// @route   GET /api/marketplace/listings/:id
// @desc    Get single listing
// @access  Public
router.get('/listings/:id', async (req, res) => {
    try {
        const listing = await MarketplaceListing.findById(req.params.id)
            .populate('seller', 'name phone email location avatar')
            .populate('inquiries.buyer', 'name phone email');

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: 'Listing not found'
            });
        }

        // Increment views
        listing.views += 1;
        await listing.save();

        res.json({
            success: true,
            data: { listing }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching listing',
            error: error.message
        });
    }
});

// @route   POST /api/marketplace/listings
// @desc    Create new listing
// @access  Private (Farmer only)
router.post('/listings', protect, authorize('farmer'), async (req, res) => {
    try {
        const listingData = {
            ...req.body,
            seller: req.user.id
        };

        const listing = await MarketplaceListing.create(listingData);

        res.status(201).json({
            success: true,
            message: 'Listing created successfully',
            data: { listing }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating listing',
            error: error.message
        });
    }
});

// @route   PUT /api/marketplace/listings/:id
// @desc    Update listing
// @access  Private (Owner only)
router.put('/listings/:id', protect, async (req, res) => {
    try {
        let listing = await MarketplaceListing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: 'Listing not found'
            });
        }

        if (listing.seller.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this listing'
            });
        }

        listing = await MarketplaceListing.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Listing updated successfully',
            data: { listing }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating listing',
            error: error.message
        });
    }
});

// @route   DELETE /api/marketplace/listings/:id
// @desc    Delete listing
// @access  Private (Owner only)
router.delete('/listings/:id', protect, async (req, res) => {
    try {
        const listing = await MarketplaceListing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: 'Listing not found'
            });
        }

        if (listing.seller.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this listing'
            });
        }

        await listing.deleteOne();

        res.json({
            success: true,
            message: 'Listing deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting listing',
            error: error.message
        });
    }
});

// @route   POST /api/marketplace/listings/:id/inquire
// @desc    Send inquiry to seller
// @access  Private (Buyer only)
router.post('/listings/:id/inquire', protect, async (req, res) => {
    try {
        const { message } = req.body;
        const listing = await MarketplaceListing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: 'Listing not found'
            });
        }

        if (listing.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'This listing is no longer active'
            });
        }

        listing.inquiries.push({
            buyer: req.user.id,
            message,
            date: new Date()
        });

        await listing.save();

        res.json({
            success: true,
            message: 'Inquiry sent successfully',
            data: { listing }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error sending inquiry',
            error: error.message
        });
    }
});

// @route   GET /api/marketplace/my-listings
// @desc    Get all listings for logged in user
// @access  Private
router.get('/my-listings', protect, async (req, res) => {
    try {
        const listings = await MarketplaceListing.find({ seller: req.user.id })
            .sort({ createdAt: -1 })
            .populate('inquiries.buyer', 'name phone email');

        res.json({
            success: true,
            count: listings.length,
            data: { listings }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching your listings',
            error: error.message
        });
    }
});

module.exports = router;
