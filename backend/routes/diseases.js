const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const DiseaseDetection = require('../models/DiseaseDetection');

// Mock AI disease detection function (in production, integrate with actual AI model)
const detectDisease = async (imageUrl, cropName) => {
    // This would call your actual AI model API
    // For now, returning mock data
    const diseases = {
        'tomato': {
            name: 'Early Blight',
            confidence: 92.5,
            severity: 'medium',
            symptoms: ['Dark spots on leaves', 'Yellowing around spots', 'Leaf wilting'],
            causes: ['Fungal infection', 'High humidity', 'Poor air circulation'],
            treatment: {
                immediate: ['Remove infected leaves', 'Improve air circulation', 'Reduce watering frequency'],
                preventive: ['Crop rotation', 'Proper spacing', 'Mulching'],
                organic: ['Neem oil spray', 'Copper fungicide', 'Baking soda solution'],
                chemical: ['Chlorothalonil', 'Mancozeb', 'Copper-based fungicides']
            }
        },
        'rice': {
            name: 'Bacterial Leaf Blight',
            confidence: 88.3,
            severity: 'high',
            symptoms: ['Water-soaked lesions', 'Yellowing of leaves', 'Leaf drying'],
            causes: ['Bacterial infection', 'Excessive nitrogen', 'High temperature and humidity'],
            treatment: {
                immediate: ['Remove infected plants', 'Drain water', 'Spray copper oxychloride'],
                preventive: ['Use resistant varieties', 'Balanced fertilization', 'Proper water management'],
                organic: ['Copper sulfate', 'Plant extracts', 'Biocontrol agents'],
                chemical: ['Streptocycline', 'Copper oxychloride', 'Validamycin']
            }
        },
        'wheat': {
            name: 'Rust Disease',
            confidence: 94.1,
            severity: 'high',
            symptoms: ['Orange pustules on leaves', 'Premature leaf drop', 'Reduced grain quality'],
            causes: ['Fungal spores', 'Moderate temperature', 'High moisture'],
            treatment: {
                immediate: ['Apply fungicides', 'Remove infected parts', 'Improve ventilation'],
                preventive: ['Use resistant varieties', 'Timely sowing', 'Crop rotation'],
                organic: ['Sulfur spray', 'Garlic extract', 'Turmeric powder'],
                chemical: ['Propiconazole', 'Tebuconazole', 'Mancozeb']
            }
        }
    };

    const disease = diseases[cropName.toLowerCase()] || diseases['tomato'];
    
    return {
        detectedDisease: disease.name,
        confidence: disease.confidence,
        severity: disease.severity,
        symptoms: disease.symptoms,
        causes: disease.causes,
        treatment: disease.treatment,
        affectedArea: 'leaves'
    };
};

// @route   POST /api/diseases/detect
// @desc    Detect disease from crop image
// @access  Private
router.post('/detect', protect, async (req, res) => {
    try {
        const { imageUrl, cropName } = req.body;

        if (!imageUrl || !cropName) {
            return res.status(400).json({
                success: false,
                message: 'Image URL and crop name are required'
            });
        }

        // Call AI detection (mock for now)
        const detection = await detectDisease(imageUrl, cropName);

        // Save to database
        const diseaseRecord = await DiseaseDetection.create({
            user: req.user.id,
            cropName,
            imageUrl,
            ...detection
        });

        res.status(201).json({
            success: true,
            message: 'Disease detected successfully',
            data: { detection: diseaseRecord }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error detecting disease',
            error: error.message
        });
    }
});

// @route   GET /api/diseases
// @desc    Get all disease detections for user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const detections = await DiseaseDetection.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            success: true,
            count: detections.length,
            data: { detections }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching disease detections',
            error: error.message
        });
    }
});

// @route   GET /api/diseases/:id
// @desc    Get single disease detection
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const detection = await DiseaseDetection.findById(req.params.id);

        if (!detection) {
            return res.status(404).json({
                success: false,
                message: 'Disease detection not found'
            });
        }

        if (detection.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this detection'
            });
        }

        res.json({
            success: true,
            data: { detection }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching disease detection',
            error: error.message
        });
    }
});

// @route   PUT /api/diseases/:id/status
// @desc    Update disease treatment status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status, notes } = req.body;

        const detection = await DiseaseDetection.findById(req.params.id);

        if (!detection) {
            return res.status(404).json({
                success: false,
                message: 'Disease detection not found'
            });
        }

        if (detection.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this detection'
            });
        }

        detection.status = status;
        if (notes) detection.notes = notes;
        if (status === 'resolved') detection.resolvedDate = new Date();

        await detection.save();

        res.json({
            success: true,
            message: 'Status updated successfully',
            data: { detection }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating status',
            error: error.message
        });
    }
});

module.exports = router;
