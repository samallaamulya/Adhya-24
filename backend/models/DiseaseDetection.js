const mongoose = require('mongoose');

const diseaseDetectionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cropName: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    detectedDisease: {
        type: String,
        required: true
    },
    confidence: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true
    },
    symptoms: [String],
    causes: [String],
    treatment: {
        immediate: [String],
        preventive: [String],
        organic: [String],
        chemical: [String]
    },
    recommendedProducts: [{
        name: String,
        type: String,
        dosage: String,
        price: Number
    }],
    affectedArea: {
        type: String,
        enum: ['leaves', 'stem', 'roots', 'fruits', 'flowers', 'whole_plant']
    },
    environmentalFactors: {
        temperature: Number,
        humidity: Number,
        rainfall: String
    },
    status: {
        type: String,
        enum: ['detected', 'treating', 'resolved', 'escalated'],
        default: 'detected'
    },
    notes: String,
    resolvedDate: Date
}, {
    timestamps: true
});

// Index for faster queries
diseaseDetectionSchema.index({ user: 1, createdAt: -1 });
diseaseDetectionSchema.index({ detectedDisease: 1 });

module.exports = mongoose.model('DiseaseDetection', diseaseDetectionSchema);
