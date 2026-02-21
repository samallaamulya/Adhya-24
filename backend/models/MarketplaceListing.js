const mongoose = require('mongoose');

const marketplaceListingSchema = new mongoose.Schema({
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cropName: {
        type: String,
        required: [true, 'Crop name is required'],
        trim: true
    },
    variety: {
        type: String,
        trim: true
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1']
    },
    unit: {
        type: String,
        enum: ['kg', 'quintal', 'ton'],
        default: 'quintal'
    },
    pricePerUnit: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price must be positive']
    },
    quality: {
        type: String,
        enum: ['A', 'B', 'C', 'Premium', 'Standard'],
        default: 'Standard'
    },
    harvestDate: {
        type: Date,
        required: true
    },
    availableFrom: {
        type: Date,
        default: Date.now
    },
    location: {
        state: { type: String, required: true },
        district: { type: String, required: true },
        village: String,
        pincode: String
    },
    images: [String],
    description: {
        type: String,
        maxlength: 1000
    },
    organicCertified: {
        type: Boolean,
        default: false
    },
    certifications: [String],
    status: {
        type: String,
        enum: ['active', 'sold', 'reserved', 'expired', 'cancelled'],
        default: 'active'
    },
    views: {
        type: Number,
        default: 0
    },
    inquiries: [{
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        message: String,
        date: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['pending', 'responded', 'closed'],
            default: 'pending'
        }
    }],
    expiryDate: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for searching
marketplaceListingSchema.index({ cropName: 1, status: 1 });
marketplaceListingSchema.index({ 'location.state': 1, 'location.district': 1 });
marketplaceListingSchema.index({ seller: 1, status: 1 });

// Auto-expire listings after 30 days
marketplaceListingSchema.pre('save', function(next) {
    if (!this.expiryDate) {
        this.expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
    next();
});

module.exports = mongoose.model('MarketplaceListing', marketplaceListingSchema);
