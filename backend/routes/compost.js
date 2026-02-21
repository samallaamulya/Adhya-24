const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Mock compost recommendation function
const getCompostRecommendation = (soilType, cropType, area) => {
    const recommendations = {
        'clay': {
            compostType: 'Organic Compost with Sand Mix',
            quantity: area * 2.5,
            benefits: ['Improves drainage', 'Reduces compaction', 'Enhances aeration'],
            composition: {
                organicMatter: '60%',
                sand: '25%',
                coirPith: '15%'
            }
        },
        'sandy': {
            compostType: 'Humus-Rich Compost',
            quantity: area * 3,
            benefits: ['Increases water retention', 'Improves nutrient holding', 'Adds organic matter'],
            composition: {
                organicMatter: '70%',
                clayLoam: '20%',
                biochar: '10%'
            }
        },
        'loamy': {
            compostType: 'Balanced NPK Compost',
            quantity: area * 2,
            benefits: ['Maintains soil health', 'Boosts microbial activity', 'Provides balanced nutrition'],
            composition: {
                organicMatter: '65%',
                vermicompost: '25%',
                rockPhosphate: '10%'
            }
        },
        'red': {
            compostType: 'Phosphorus-Rich Compost',
            quantity: area * 2.8,
            benefits: ['Corrects phosphorus deficiency', 'Improves soil structure', 'Enhances root growth'],
            composition: {
                organicMatter: '55%',
                rockPhosphate: '30%',
                bonemeal: '15%'
            }
        },
        'black': {
            compostType: 'Micronutrient Enriched Compost',
            quantity: area * 2.2,
            benefits: ['Provides micronutrients', 'Maintains fertility', 'Improves water retention'],
            composition: {
                organicMatter: '70%',
                seaweedExtract: '15%',
                minerals: '15%'
            }
        }
    };

    const baseRecommendation = recommendations[soilType.toLowerCase()] || recommendations['loamy'];
    
    return {
        ...baseRecommendation,
        applicationMethod: 'Mix thoroughly with top 6 inches of soil',
        applicationTiming: 'Apply 2-3 weeks before sowing',
        frequency: 'Every season',
        estimatedCost: baseRecommendation.quantity * 150 // ₹150 per quintal
    };
};

// @route   POST /api/compost/recommend
// @desc    Get compost recommendation
// @access  Private
router.post('/recommend', protect, async (req, res) => {
    try {
        const { soilType, cropType, area } = req.body;

        if (!soilType || !cropType || !area) {
            return res.status(400).json({
                success: false,
                message: 'Soil type, crop type, and area are required'
            });
        }

        const recommendation = getCompostRecommendation(soilType, cropType, area);

        res.json({
            success: true,
            data: {
                soilType,
                cropType,
                area,
                ...recommendation
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating compost recommendation',
            error: error.message
        });
    }
});

// @route   GET /api/compost/types
// @desc    Get available compost types
// @access  Public
router.get('/types', async (req, res) => {
    try {
        const compostTypes = [
            {
                name: 'Organic Compost',
                description: 'General purpose organic matter from decomposed plant materials',
                npk: '1.5-1-1',
                price: 150
            },
            {
                name: 'Vermicompost',
                description: 'Nutrient-rich compost produced by earthworms',
                npk: '2-1.5-1.5',
                price: 250
            },
            {
                name: 'Farm Yard Manure (FYM)',
                description: 'Traditional compost from cattle waste',
                npk: '0.5-0.25-0.5',
                price: 100
            },
            {
                name: 'Green Manure',
                description: 'Fresh plant materials turned into soil',
                npk: '2-0.5-1',
                price: 80
            },
            {
                name: 'Biochar Compost',
                description: 'Carbon-rich compost for long-term soil improvement',
                npk: '1-0.5-0.5',
                price: 300
            }
        ];

        res.json({
            success: true,
            count: compostTypes.length,
            data: { compostTypes }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching compost types',
            error: error.message
        });
    }
});

module.exports = router;
