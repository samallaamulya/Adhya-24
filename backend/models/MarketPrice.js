const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
    cropName: {
        type: String,
        required: true,
        index: true
    },
    variety: {
        type: String
    },
    market: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    district: {
        type: String
    },
    price: {
        min: { type: Number, required: true },
        max: { type: Number, required: true },
        modal: { type: Number, required: true }
    },
    unit: {
        type: String,
        default: 'quintal',
        enum: ['quintal', 'kg', 'ton']
    },
    date: {
        type: Date,
        required: true,
        index: true
    },
    source: {
        type: String,
        default: 'government'
    },
    quality: {
        type: String,
        enum: ['A', 'B', 'C', 'FAQ'],
        default: 'FAQ'
    }
}, {
    timestamps: true
});

// Compound index for efficient queries
marketPriceSchema.index({ cropName: 1, date: -1 });
marketPriceSchema.index({ market: 1, date: -1 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
