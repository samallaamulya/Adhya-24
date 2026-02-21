const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Crop name is required'],
        trim: true
    },
    variety: {
        type: String,
        trim: true
    },
    area: {
        type: Number,
        required: [true, 'Cultivation area is required'],
        min: [0, 'Area must be positive']
    },
    sowingDate: {
        type: Date,
        required: true
    },
    expectedHarvestDate: {
        type: Date,
        required: true
    },
    actualHarvestDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['planned', 'sowing', 'growing', 'harvested', 'sold'],
        default: 'planned'
    },
    soilType: {
        type: String,
        enum: ['clay', 'sandy', 'loamy', 'silt', 'red', 'black', 'alluvial'],
        required: true
    },
    irrigationType: {
        type: String,
        enum: ['drip', 'sprinkler', 'flood', 'rainfed'],
        required: true
    },
    fertilizers: [{
        name: String,
        quantity: Number,
        unit: String,
        appliedDate: Date
    }],
    pesticides: [{
        name: String,
        quantity: Number,
        unit: String,
        appliedDate: Date,
        reason: String
    }],
    expectedYield: {
        type: Number, // in quintals
        required: true
    },
    actualYield: {
        type: Number
    },
    expenses: {
        seeds: { type: Number, default: 0 },
        fertilizers: { type: Number, default: 0 },
        pesticides: { type: Number, default: 0 },
        labor: { type: Number, default: 0 },
        irrigation: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    revenue: {
        type: Number,
        default: 0
    },
    notes: {
        type: String,
        maxlength: 500
    }
}, {
    timestamps: true
});

// Virtual for total expenses
cropSchema.virtual('totalExpenses').get(function() {
    return Object.values(this.expenses).reduce((sum, val) => sum + val, 0);
});

// Virtual for profit
cropSchema.virtual('profit').get(function() {
    return this.revenue - this.totalExpenses;
});

cropSchema.set('toJSON', { virtuals: true });
cropSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Crop', cropSchema);
