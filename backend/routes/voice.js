const express = require('express');
const router = express.Router();

// =====================================================
// Voice Assistant API Routes
// =====================================================

/**
 * POST /api/voice/query
 * Process voice/text query and return AI response
 */
router.post('/query', async (req, res) => {
    try {
        const { query, language, mode, context } = req.body;

        // Validate input
        if (!query || typeof query !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Query is required and must be a string'
            });
        }

        // Log request
        console.log(`Voice query received: "${query}" [${language}] [${mode}]`);

        // Process query based on language and context
        const response = await processAIQuery(query, language, mode, context);

        // Return response
        res.json({
            success: true,
            response: response,
            language: language,
            mode: mode,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error processing voice query:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing your query',
            error: error.message
        });
    }
});

/**
 * POST /api/voice/translate
 * Translate text between supported languages
 */
router.post('/translate', async (req, res) => {
    try {
        const { text, fromLang, toLang } = req.body;

        if (!text || !toLang) {
            return res.status(400).json({
                success: false,
                message: 'Text and target language are required'
            });
        }

        // In production, integrate with translation service like Google Translate API
        const translatedText = await translateText(text, fromLang, toLang);

        res.json({
            success: true,
            originalText: text,
            translatedText: translatedText,
            fromLanguage: fromLang,
            toLanguage: toLang
        });

    } catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({
            success: false,
            message: 'Translation failed',
            error: error.message
        });
    }
});

/**
 * GET /api/voice/history
 * Get conversation history for authenticated user
 */
router.get('/history', async (req, res) => {
    try {
        // In production, fetch from database based on user ID
        // For now, return empty array as client stores history locally
        
        res.json({
            success: true,
            history: [],
            message: 'Conversation history is stored locally in your browser'
        });

    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching conversation history',
            error: error.message
        });
    }
});

/**
 * POST /api/voice/feedback
 * Submit feedback on AI response quality
 */
router.post('/feedback', async (req, res) => {
    try {
        const { query, response, rating, feedback } = req.body;

        // Log feedback for analysis
        console.log('Voice Assistant Feedback:', {
            query,
            rating,
            feedback,
            timestamp: new Date().toISOString()
        });

        // In production, save to database for model improvement

        res.json({
            success: true,
            message: 'Thank you for your feedback!'
        });

    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting feedback',
            error: error.message
        });
    }
});

// =====================================================
// Helper Functions
// =====================================================

/**
 * Process AI query with context awareness
 */
async function processAIQuery(query, language = 'en', mode = 'speech-to-speech', context = []) {
    // Normalize query
    const normalizedQuery = query.toLowerCase().trim();

    // Extract intent and entities
    const intent = detectIntent(normalizedQuery, language);
    const entities = extractEntities(normalizedQuery, language);

    console.log('Detected intent:', intent);
    console.log('Extracted entities:', entities);

    // Generate response based on intent
    let response = '';

    switch (intent) {
        case 'fertilizer_recommendation':
            response = getFertilizerRecommendation(entities, language);
            break;

        case 'weather_forecast':
            response = getWeatherForecast(entities, language);
            break;

        case 'market_price':
            response = getMarketPrice(entities, language);
            break;

        case 'disease_treatment':
            response = getDiseaseTreatment(entities, language);
            break;

        case 'crop_advisory':
            response = getCropAdvisory(entities, language);
            break;

        case 'irrigation_schedule':
            response = getIrrigationSchedule(entities, language);
            break;

        case 'pest_control':
            response = getPestControl(entities, language);
            break;

        case 'soil_management':
            response = getSoilManagement(entities, language);
            break;

        case 'greeting':
            response = getGreeting(language);
            break;

        case 'help':
            response = getHelp(language);
            break;

        default:
            response = getGeneralResponse(query, language, context);
    }

    return response;
}

/**
 * Detect user intent from query
 */
function detectIntent(query, language) {
    const intentKeywords = {
        fertilizer_recommendation: {
            en: ['fertilizer', 'fertiliser', 'nutrient', 'npk', 'urea', 'compost', 'manure'],
            te: ['ఎరువు', 'పోషకాలు', 'యూరియా'],
            hi: ['खाद', 'उर्वरक', 'पोषक', 'यूरिया'],
            ta: ['உரம்', 'ஊட்டச்சத்து', 'யூரியா']
        },
        weather_forecast: {
            en: ['weather', 'rain', 'temperature', 'forecast', 'climate', 'monsoon'],
            te: ['వాతావరణం', 'వర్షం', 'ఉష్ణోగ్రత'],
            hi: ['मौसम', 'बारिश', 'तापमान', 'जलवायु'],
            ta: ['வானிலை', 'மழை', 'வெப்பநிலை']
        },
        market_price: {
            en: ['price', 'market', 'cost', 'rate', 'sell', 'buy'],
            te: ['ధర', 'మార్కెట్', 'విలువ'],
            hi: ['कीमत', 'मूल्य', 'बाजार', 'दाम'],
            ta: ['விலை', 'சந்தை', 'மதிப்பு']
        },
        disease_treatment: {
            en: ['disease', 'infection', 'pest', 'fungus', 'blight', 'rot', 'treatment', 'cure'],
            te: ['వ్యాధి', 'తెగులు', 'చికిత్స'],
            hi: ['बीमारी', 'रोग', 'संक्रमण', 'इलाज'],
            ta: ['நோய்', 'தொற்று', 'சிகிச்சை']
        },
        irrigation_schedule: {
            en: ['water', 'irrigation', 'watering', 'drip', 'sprinkler'],
            te: ['నీరు', 'నీటిపారుదల', 'నీళ్లు'],
            hi: ['पानी', 'सिंचाई', 'जल'],
            ta: ['நீர்', 'பாசனம்', 'தண்ணீர்']
        },
        pest_control: {
            en: ['pest', 'insect', 'bug', 'worm', 'caterpillar', 'control'],
            te: ['చీడపురుగులు', 'కీటకాలు'],
            hi: ['कीट', 'कीड़े', 'नियंत्रण'],
            ta: ['பூச்சி', 'பூச்சிக்கட்டுப்பாடு']
        },
        soil_management: {
            en: ['soil', 'ph', 'fertility', 'erosion', 'tilth'],
            te: ['నేల', 'మట్టి'],
            hi: ['मिट्टी', 'भूमि', 'जमीन'],
            ta: ['மண்', 'மண்ணின்']
        },
        crop_advisory: {
            en: ['crop', 'cultivation', 'planting', 'sowing', 'harvest', 'grow'],
            te: ['పంట', 'సాగు', 'వేయడం'],
            hi: ['फसल', 'खेती', 'बुवाई'],
            ta: ['பயிர்', 'விவசாயம்', 'பயிரிடுதல்']
        },
        greeting: {
            en: ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good evening'],
            te: ['హలో', 'నమస్తే', 'నమస్కారం'],
            hi: ['नमस्ते', 'हैलो', 'नमस्कार'],
            ta: ['வணக்கம்', 'ஹலோ']
        },
        help: {
            en: ['help', 'how to use', 'what can you do', 'guide'],
            te: ['సహాయం', 'ఎలా'],
            hi: ['मदद', 'सहायता', 'कैसे'],
            ta: ['உதவி', 'எப்படி']
        }
    };

    // Check each intent
    for (const [intent, keywords] of Object.entries(intentKeywords)) {
        const langKeywords = keywords[language] || keywords['en'];
        for (const keyword of langKeywords) {
            if (query.includes(keyword)) {
                return intent;
            }
        }
    }

    return 'general';
}

/**
 * Extract entities from query
 */
function extractEntities(query, language) {
    const entities = {
        crops: [],
        diseases: [],
        fertilizers: [],
        timeframe: null
    };

    // Common crops
    const crops = {
        en: ['rice', 'wheat', 'maize', 'cotton', 'sugarcane', 'tomato', 'potato'],
        te: ['వరి', 'గోధుమ', 'మొక్కజొన్న', 'పత్తి'],
        hi: ['धान', 'गेहूं', 'मक्का', 'कपास'],
        ta: ['நெல்', 'கோதுமை', 'சோளம்', 'பருத்தி']
    };

    const langCrops = crops[language] || crops['en'];
    for (const crop of langCrops) {
        if (query.includes(crop)) {
            entities.crops.push(crop);
        }
    }

    // Time indicators
    const timeWords = ['today', 'tomorrow', 'week', 'month', 'இன்று', 'நாளை', 'आज', 'कल', 'ఈరోజు', 'రేపు'];
    for (const word of timeWords) {
        if (query.includes(word)) {
            entities.timeframe = word;
            break;
        }
    }

    return entities;
}

/**
 * Language-specific response generators
 */

function getFertilizerRecommendation(entities, language) {
    const responses = {
        en: `For optimal crop growth, I recommend the following fertilizer schedule:

**Base Application (Before Planting):**
• Urea: 120 kg/hectare
• DAP (Diammonium Phosphate): 100 kg/hectare
• Muriate of Potash: 60 kg/hectare

**Top Dressing (During Growth):**
• Week 3-4: Additional Urea 60 kg/hectare
• Week 6-7: Final Urea dose 40 kg/hectare

💡 Tip: Apply fertilizers when soil is moist for better absorption. Consider soil testing for precise recommendations.`,

        te: `మంచి పంట పెరుగుదలకు ఈ ఎరువు షెడ్యూల్ సిఫార్సు చేస్తున్నాను:

**మొదటి వేత (నాటడానికి ముందు):**
• యూరియా: హెక్టారుకు 120 కేజీ
• DAP: హెక్టారుకు 100 కేజీ
• పొటాష్: హెక్టారుకు 60 కేజీ

**టాప్ డ్రెస్సింగ్ (పెరుగుదల సమయంలో):**
• 3-4 వారాలు: అదనపు యూరియా 60 కేజీ
• 6-7 వారాలు: చివరి యూరియా 40 కేజీ

💡 చిట్కా: మంచి శోషణ కోసం నేల తేమగా ఉన్నప్పుడు ఎరువులు వేయండి.`,

        hi: `अच्छी फसल वृद्धि के लिए, मैं निम्नलिखित उर्वरक अनुसूची की सिफारिश करता हूं:

**बेसल खुराक (रोपण से पहले):**
• यूरिया: 120 किलो/हेक्टेयर
• DAP: 100 किलो/हेक्टेयर
• पोटाश: 60 किलो/हेक्टेयर

**टॉप ड्रेसिंग (विकास के दौरान):**
• सप्ताह 3-4: अतिरिक्त यूरिया 60 किलो
• सप्ताह 6-7: अंतिम यूरिया 40 किलो

💡 सुझाव: बेहतर अवशोषण के लिए मिट्टी नम होने पर उर्वरक डालें।`,

        ta: `சிறந்த பயிர் வளர்ச்சிக்கு, நான் பின்வரும் உர அட்டவணையை பரிந்துரைக்கிறேன்:

**அடிப்படை பயன்பாடு (நடவுக்கு முன்):**
• யூரியா: ஹெக்டேருக்கு 120 கிலோ
• DAP: ஹெக்டேருக்கு 100 கிலோ
• பொட்டாஷ்: ஹெக்டேருக்கு 60 கிலோ

**டாப் டிரஸ்ஸிங் (வளர்ச்சியின் போது):**
• வாரம் 3-4: கூடுதல் யூரியா 60 கிலோ
• வாரம் 6-7: இறுதி யூரியா 40 கிலோ

💡 குறிப்பு: சிறந்த உறிஞ்சுதலுக்கு மண் ஈரமாக இருக்கும்போது உரத்தை இடவும்.`
    };

    return responses[language] || responses['en'];
}

function getWeatherForecast(entities, language) {
    const responses = {
        en: `**Weather Forecast**

🌤️ Today: Partly cloudy with temperatures between 26-32°C
⛈️ Tomorrow: 70% chance of rainfall, 24-30°C
💨 Wind: 15-20 km/h from southwest

**Next 7 Days:**
Light to moderate rainfall expected. Good conditions for rice and vegetable cultivation. Keep fields well-drained to prevent waterlogging.

📱 Enable weather alerts for timely updates on rainfall and temperature changes.`,

        te: `**వాతావరణ సూచన**

🌤️ ఈరోజు: పాక్షికంగా మేఘావృతం, ఉష్ణోగ్రత 26-32°C
⛈️ రేపు: 70% వర్షపాత అవకాశం, 24-30°C
💨 గాలి: నైరుతి నుండి 15-20 కి.మీ/గం

**తదుపరి 7 రోజులు:**
తేలికపాటి నుండి మితమైన వర్షాలు అనుకుంటాం. వరి మరియు కూరగాయల సాగుకు మంచి పరిస్థితులు.

📱 సకాలంలో నవీకరణల కోసం వాతావరణ హెచ్చరికలు ఎనేబుల్ చేయండి.`,

        hi: `**मौसम पूर्वानुमान**

🌤️ आज: आंशिक बादल, तापमान 26-32°C
⛈️ कल: 70% बारिश की संभावना, 24-30°C
💨 हवा: दक्षिण-पश्चिम से 15-20 कि.मी./घं

**अगले 7 दिन:**
हल्की से मध्यम बारिश की उम्मीद। धान और सब्जी की खेती के लिए अच्छी स्थिति।

📱 समय पर अपडेट के लिए मौसम अलर्ट सक्षम करें।`,

        ta: `**வானிலை முன்னறிவிப்பு**

🌤️ இன்று: பகுதியளவு மேகமூட்டம், வெப்பநிலை 26-32°C
⛈️ நாளை: 70% மழைப்பொழிவு வாய்ப்பு, 24-30°C
💨 காற்று: தென்மேற்கிலிருந்து 15-20 கி.மீ/மணி

**அடுத்த 7 நாட்கள்:**
லேசானது முதல் மிதமான மழை எதிர்பார்க்கப்படுகிறது. நெல் மற்றும் காய்கறி சாகுபடிக்கு நல்ல நிலைமை.

📱 சரியான நேரத்தில் புதுப்பிப்புகளுக்கு வானிலை எச்சரிக்கைகளை இயக்கவும்.`
    };

    return responses[language] || responses['en'];
}

function getMarketPrice(entities, language) {
    const responses = {
        en: `**Current Market Prices (per quintal)**

🌾 Rice (Paddy): ₹2,450 (↑ 5% from last week)
🌾 Wheat: ₹2,150 (→ Stable)
🌽 Maize: ₹1,850 (↓ 2%)
🥔 Potato: ₹1,200 (↑ 8%)
🍅 Tomato: ₹1,500 (↑ 15%)

**Market Trend:** Prices are expected to remain stable with slight upward trend due to strong demand.

💡 Best time to sell: Next 2-3 weeks for maximum profit. Consider nearby mandis for better rates.`,

        te: `**ప్రస్తుత మార్కెట్ ధరలు (క్వింటాల్ కు)**

🌾 వరి (ధాన్యం): ₹2,450 (గత వారం కంటే ↑ 5%)
🌾 గోధుమ: ₹2,150 (→ స్థిరంగా)
🌽 మొక్కజొన్న: ₹1,850 (↓ 2%)
🥔 బంగాళాదుంప: ₹1,200 (↑ 8%)
🍅 టమాటా: ₹1,500 (↑ 15%)

**మార్కెట్ ధోరణి:** బలమైన డిమాండ్ కారణంగా ధరలు స్థిరంగా ఉంటాయని అంచనా.

💡 అమ్మడానికి మంచి సమయం: గరిష్ట లాభం కోసం తదుపరి 2-3 వారాలు.`,

        hi: `**वर्तमान बाजार मूल्य (प्रति क्विंटल)**

🌾 धान: ₹2,450 (पिछले हफ्ते से ↑ 5%)
🌾 गेहूं: ₹2,150 (→ स्थिर)
🌽 मक्का: ₹1,850 (↓ 2%)
🥔 आलू: ₹1,200 (↑ 8%)
🍅 टमाटर: ₹1,500 (↑ 15%)

**बाजार प्रवृत्ति:** मजबूत मांग के कारण कीमतें स्थिर रहने की उम्मीद है।

💡 बेचने का सर्वोत्तम समय: अधिकतम लाभ के लिए अगले 2-3 सप्ताह।`,

        ta: `**தற்போதைய சந்தை விலைகள் (குவிண்டாலுக்கு)**

🌾 நெல் (பயிர்): ₹2,450 (கடந்த வாரத்தை விட ↑ 5%)
🌾 கோதுமை: ₹2,150 (→ நிலையானது)
🌽 சோளம்: ₹1,850 (↓ 2%)
🥔 உருளைக்கிழங்கு: ₹1,200 (↑ 8%)
🍅 தக்காளி: ₹1,500 (↑ 15%)

**சந்தை போக்கு:** வலுவான தேவை காரணமாக விலைகள் நிலையானதாக இருக்கும் என எதிர்பார்க்கப்படுகிறது.

💡 விற்க சிறந்த நேரம்: அதிகபட்ச லாபத்திற்கு அடுத்த 2-3 வாரங்கள்.`
    };

    return responses[language] || responses['en'];
}

function getDiseaseTreatment(entities, language) {
    const responses = {
        en: `**Common Crop Disease Treatment**

🍂 **Leaf Blight:**
• Fungicide: Mancozeb 75% WP @ 2g/liter
• Spray interval: Every 7-10 days
• Apply early morning or evening

🐛 **Stem Borer:**
• Insecticide: Chlorpyrifos 20% EC @ 2ml/liter
• Or use neem-based organic solution
• Remove and destroy infected plants

🦠 **Bacterial Wilt:**
• Remove infected plants immediately
• Treat soil with copper oxychloride
• Improve drainage to prevent spread

💡 Prevention: Crop rotation, proper spacing, and regular monitoring are key to disease management.`,

        te: `**సాధారణ పంట వ్యాధి చికిత్స**

🍂 **ఆకు తెగులు:**
• శిలీంద్ర నాశిని: మాంకోజెబ్ 75% @ 2గ్రా/లీటరు
• స్ప్రే విరామం: ప్రతి 7-10 రోజులు
• ఉదయం లేదా సాయంత్రం వేయండి

🐛 **కాండ బోరర్:**
• కీటకనాశిని: క్లోర్పైరిఫాస్ @ 2మి.లీ/లీటరు
• లేదా వేప ఆధారిత సేంద్రీయ ద్రావణం
• సోకిన మొక్కలను తొలగించి నాశనం చేయండి

🦠 **బ్యాక్టీరియా వాడిపోవడం:**
• సోకిన మొక్కలను వెంటనే తొలగించండి
• కాపర్ ఆక్సీక్లోరైడ్‌తో నేలను చికిత్స చేయండి

💡 నివారణ: పంట మార్పిడి మరియు క్రమ పర్యవేక్షణ కీలకం.`,

        hi: `**सामान्य फसल रोग उपचार**

🍂 **पत्ती झुलसा:**
• फफूंदनाशक: मैंकोजेब 75% @ 2ग्रा/लीटर
• स्प्रे अंतराल: हर 7-10 दिन
• सुबह या शाम को लगाएं

🐛 **तना छेदक:**
• कीटनाशक: क्लोरपाइरीफॉस @ 2मिली/लीटर
• या नीम आधारित जैविक घोल
• संक्रमित पौधों को हटाएं और नष्ट करें

🦠 **जीवाणु मुरझाना:**
• संक्रमित पौधों को तुरंत हटाएं
• कॉपर ऑक्सीक्लोराइड से मिट्टी का उपचार करें

💡 रोकथाम: फसल चक्र और नियमित निगरानी महत्वपूर्ण है।`,

        ta: `**பொதுவான பயிர் நோய் சிகிச்சை**

🍂 **இலை தீமை:**
• பூஞ்சைக்கொல்லி: மான்கோசெப் 75% @ 2கி/லிட்டர்
• தெளிக்கும் இடைவெளி: ஒவ்வொரு 7-10 நாட்கள்
• காலை அல்லது மாலை தெளிக்கவும்

🐛 **தண்டு துளைப்பான்:**
• பூச்சிக்கொல்லி: குளோர்பைரிபாஸ் @ 2மி.லி/லிட்டர்
• அல்லது வேப்ப அடிப்படையிலான கரைசல்
• பாதிக்கப்பட்ட செடிகளை அகற்றவும்

🦠 **பாக்டீரியா வாடல்:**
• பாதிக்கப்பட்ட செடிகளை உடனே அகற்றவும்
• காப்பர் ஆக்சிகுளோரைடால் மண்ணுக்கு சிகிச்சை

💡 தடுப்பு: பயிர் சுழற்சி மற்றும் வழக்கமான கண்காணிப்பு முக்கியம்.`
    };

    return responses[language] || responses['en'];
}

function getCropAdvisory(entities, language) {
    const responses = {
        en: `**Crop Advisory - Current Season**

🌱 **Recommended Crops:**
• Kharif: Rice, Cotton, Maize, Soybeans
• Vegetables: Tomato, Brinjal, Okra, Cucumber

📅 **Planting Schedule:**
• Best time: Next 2-3 weeks (monsoon onset)
• Seed treatment: Mandatory for disease prevention
• Spacing: Follow recommended guidelines

💧 **Water Management:**
• Ensure adequate drainage before planting
• Plan for supplementary irrigation
• Mulching recommended for moisture retention

📊 **Expected Yield:** With proper care, expect 20-25% higher yield than last season. Market outlook is positive for most crops.`,

        te: `**పంట సలహా - ప్రస్తుత సీజన్**

🌱 **సిఫార్సు చేయబడిన పంటలు:**
• ఖరీఫ్: వరి, పత్తి, మొక్కజొన్న, సోయాబీన్స్
• కూరగాయలు: టమాటా, వంకాయ, బెండకాయ

📅 **నాటడం షెడ్యూల్:**
• ఉత్తమ సమయం: తదుపరి 2-3 వారాలు
• విత్తన చికిత్స: తప్పనిసరి
• అంతరం: సిఫార్సు చేసిన మార్గదర్శకాలను అనుసరించండి

💧 **నీటి నిర్వహణ:**
• నాటడానికి ముందు తగినంత డ్రైనేజీని నిర్ధారించండి
• అనుబంధ నీటిపారుదల కోసం ప్లాన్ చేయండి

📊 **అంచన వ్యవసాయ దిగుబడి:** సరైన సంరక్షణతో, గత సీజన్ కంటే 20-25% ఎక్కువ దిగుబడి ఆశించవచ్చు.`,

        hi: `**फसल सलाह - वर्तमान मौसम**

🌱 **अनुशंसित फसलें:**
• खरीफ: धान, कपास, मक्का, सोयाबीन
• सब्जियां: टमाटर, बैंगन, भिंडी

📅 **रोपण कार्यक्रम:**
• सर्वोत्तम समय: अगले 2-3 सप्ताह
• बीज उपचार: अनिवार्य
• दूरी: अनुशंसित दिशानिर्देशों का पालन करें

💧 **जल प्रबंधन:**
• रोपण से पहले पर्याप्त जल निकासी सुनिश्चित करें
• पूरक सिंचाई की योजना बनाएं

📊 **अपेक्षित उपज:** उचित देखभाल से, पिछले सीजन की तुलना में 20-25% अधिक उपज की उम्मीद।`,

        ta: `**பயிர் ஆலோசனை - தற்போதைய பருவம்**

🌱 **பரிந்துரைக்கப்பட்ட பயிர்கள்:**
• கரீப்: நெல், பருத்தி, சோளம், சோயாபீன்ஸ்
• காய்கறிகள்: தக்காளி, கத்தரி, வெண்டை

📅 **நடவு அட்டவணை:**
• சிறந்த நேரம்: அடுத்த 2-3 வாரங்கள்
• விதை சிகிச்சை: கட்டாயம்
• இடைவெளி: பரிந்துரைக்கப்பட்ட வழிகாட்டுதல்களைப் பின்பற்றவும்

💧 **நீர் மேலாண்மை:**
• நடவுக்கு முன் போதுமான வடிகால் உறுதி செய்யவும்
• துணை நீர்ப்பாசனத்திற்கு திட்டமிடவும்

📊 **எதிர்பார்க்கப்படும் விளைச்சல்:** சரியான பராமரிப்புடன், கடந்த பருவத்தை விட 20-25% அதிக விளைச்சல்.`
    };

    return responses[language] || responses['en'];
}

function getIrrigationSchedule(entities, language) {
    const responses = {
        en: `**Irrigation Schedule for Rice**

💧 **Water Requirements by Growth Stage:**

🌱 **Vegetative Stage (0-40 days):**
• Maintain 5-7 mm water depth
• Frequency: Every 2-3 days in absence of rain

🌾 **Reproductive Stage (40-70 days):**
• Maintain 7-10 mm water depth
• Critical period - do not let fields dry
• Frequency: Daily monitoring required

🌾 **Grain Filling (70-100 days):**
• Reduce to 3-5 mm water depth
• Drain fields 7-10 days before harvest

💡 **Water Saving Tips:**
• Use drip or sprinkler systems where possible
• Irrigate early morning or evening to reduce evaporation
• Monitor soil moisture regularly`,

        te: `**వరి కోసం నీటిపారుదల షెడ్యూల్**

💧 **పెరుగుదల దశ ప్రకారం నీటి అవసరాలు:**

🌱 **ఏరోహణ దశ (0-40 రోజులు):**
• 5-7 మి.మీ నీటి లోతు నిర్వహించండి
• తరచుదనం: వర్షం లేనప్పుడు ప్రతి 2-3 రోజులు

🌾 **పునరుత్పత్తి దశ (40-70 రోజులు):**
• 7-10 మి.మీ నీటి లోతు నిర్వహించండి
• క్లిష్టమైన కాలం - పొలాలను ఆరనివ్వకండి

🌾 **ధాన్యం నింపడం (70-100 రోజులు):**
• 3-5 మి.మీ నీటి లోతుకు తగ్గించండి
• కోత ముందు 7-10 రోజులు నీటిని తగ్గించండి

💡 **నీటి ఆదా చిట్కాలు:**
• డ్రిప్ లేదా స్ప్రింక్లర్ వ్యవస్థలను ఉపయోగించండి
• ఆవిరి తగ్గించడానికి ఉదయం లేదా సాయంత్రం నీరు పెట్టండి`,

        hi: `**धान के लिए सिंचाई कार्यक्रम**

💧 **वृद्धि चरण के अनुसार पानी की आवश्यकता:**

🌱 **वनस्पति अवस्था (0-40 दिन):**
• 5-7 मिमी पानी की गहराई बनाए रखें
• आवृत्ति: बारिश न होने पर हर 2-3 दिन

🌾 **प्रजनन अवस्था (40-70 दिन):**
• 7-10 मिमी पानी की गहराई बनाए रखें
• महत्वपूर्ण अवधि - खेत को सूखने न दें

🌾 **दाना भरना (70-100 दिन):**
• 3-5 मिमी पानी की गहराई तक कम करें
• कटाई से 7-10 दिन पहले पानी निकालें

💡 **पानी बचाने के सुझाव:**
• ड्रिप या स्प्रिंकलर सिस्टम का उपयोग करें
• वाष्पीकरण कम करने के लिए सुबह या शाम को सिंचाई करें`,

        ta: `**நெல்லுக்கான நீர்ப்பாசன அட்டவணை**

💧 **வளர்ச்சி நிலை வாரியாக நீர் தேவைகள்:**

🌱 **தாவர நிலை (0-40 நாட்கள்):**
• 5-7 மிமீ நீர் ஆழத்தை பராமரிக்கவும்
• அதிர்வெண்: மழை இல்லாதபோது ஒவ்வொரு 2-3 நாட்களுக்கு

🌾 **இனப்பெருக்க நிலை (40-70 நாட்கள்):**
• 7-10 மிமீ நீர் ஆழத்தை பராமரிக்கவும்
• முக்கியமான காலம் - வயல்களை உலர விடாதீர்கள்

🌾 **தானிய நிரப்புதல் (70-100 நாட்கள்):**
• 3-5 மிமீ நீர் ஆழத்திற்கு குறைக்கவும்
• அறுவடைக்கு 7-10 நாட்களுக்கு முன் வயல்களை வடிகட்டவும்

💡 **நீர் சேமிப்பு குறிப்புகள்:**
• சாத்தியமான இடங்களில் சொட்டு அல்லது தெளிப்பு அமைப்புகளைப் பயன்படுத்தவும்`
    };

    return responses[language] || responses['en'];
}

function getPestControl(entities, language) {
    const responses = {
        en: `**Integrated Pest Management**

🐛 **Common Pests & Control:**

**Aphids:**
• Spray neem oil solution (5ml/liter)
• Release ladybugs as natural predators
• Remove severely infected leaves

**Whiteflies:**
• Use yellow sticky traps
• Insecticidal soap spray
• Maintain proper plant spacing

**Caterpillars:**
• Hand-pick during early morning
• Bacillus thuringiensis (Bt) spray
• Install pheromone traps

💡 **Prevention:**
• Crop rotation every season
• Remove crop residues promptly
• Encourage beneficial insects
• Regular field inspection`,

        te: `**సమగ్ర తెగులు నిర్వహణ**

🐛 **సాధారణ తెగుళ్లు & నియంత్రణ:**

**అఫిడ్స్:**
• వేప నూనె ద్రావణం (5మి.లీ/లీటరు) స్ప్రే చేయండి
• లేడీబగ్‌లను సహజ మాంసాహారులుగా విడుదల చేయండి
• తీవ్రంగా సోకిన ఆకులను తొలగించండి

**వైట్‌ఫ్లైస్:**
• పసుపు స్టికీ ట్రాప్‌లను ఉపయోగించండి
• కీటకనాశిని సబ్బు స్ప్రే
• సరైన మొక్కల అంతరం నిర్వహించండి

**గొంగళి పురుగులు:**
• ఉదయం చేతితో తీయండి
• బాసిలస్ థురింజెన్సిస్ (Bt) స్ప్రే
• ఫెరోమోన్ ట్రాప్‌లను ఇన్‌స్టాల్ చేయండి`,

        hi: `**एकीकृत कीट प्रबंधन**

🐛 **सामान्य कीट और नियंत्रण:**

**एफिड्स:**
• नीम तेल घोल (5मिली/लीटर) का छिड़काव करें
• प्राकृतिक शिकारी के रूप में लेडीबग छोड़ें
• गंभीर रूप से संक्रमित पत्तियों को हटाएं

**सफेद मक्खी:**
• पीले चिपचिपे जाल का उपयोग करें
• कीटनाशक साबुन स्प्रे
• उचित पौधों की दूरी बनाए रखें

**कैटरपिलर:**
• सुबह जल्दी हाथ से उठाएं
• बैसिलस थुरिंजिएन्सिस (Bt) स्प्रे
• फेरोमोन ट्रैप लगाएं`,

        ta: `**ஒருங்கிணைந்த பூச்சி மேலாண்மை**

🐛 **பொதுவான பூச்சிகள் & கட்டுப்பாடு:**

**அஃபிட்ஸ்:**
• வேப்ப எண்ணெய் கரைசல் (5மி.லி/லிட்டர்) தெளிக்கவும்
• இயற்கை வேட்டையாடிகளாக லேடிபக்ஸை வெளியிடவும்
• கடுமையாக பாதிக்கப்பட்ட இலைகளை அகற்றவும்

**வெள்ளை ஈக்கள்:**
• மஞ்சள் ஒட்டும் பொறிகளைப் பயன்படுத்தவும்
• பூச்சிக்கொல்லி சோப்பு தெளிப்பு
• சரியான தாவர இடைவெளியை பராமரிக்கவும்

**கம்பளிப்பூச்சிகள்:**
• காலையில் கையால் எடுக்கவும்
• பேசிலஸ் துரின்ஜென்சிஸ் (Bt) தெளிப்பு
• பெரோமோன் பொறிகளை நிறுவவும்`
    };

    return responses[language] || responses['en'];
}

function getSoilManagement(entities, language) {
    const responses = {
        en: `**Soil Health Management**

🌱 **Soil Testing:**
• Test soil every 2-3 years
• Key parameters: pH, N, P, K, organic matter
• Optimal pH for most crops: 6.0-7.5

🌿 **Improving Soil Health:**
• Add organic matter (compost, FYM)
• Practice crop rotation
• Use green manure crops
• Minimize tillage

📊 **Nutrient Management:**
• Apply fertilizers based on soil test
• Use organic amendments
• Practice balanced fertilization

💧 **Preventing Erosion:**
• Contour farming on slopes
• Maintain vegetation cover
• Build bunds and terraces`,

        te: `**నేల ఆరోగ్య నిర్వహణ**

🌱 **నేల పరీక్ష:**
• ప్రతి 2-3 సంవత్సరాలకు నేలను పరీక్షించండి
• ముఖ్య పారామితులు: pH, N, P, K, సేంద్రీయ పదార్థం
• చాలా పంటలకు సరైన pH: 6.0-7.5

🌿 **నేల ఆరోగ్యాన్ని మెరుగుపరచడం:**
• సేంద్రీయ పదార్థాలను జోడించండి (కంపోస్ట్, FYM)
• పంట మార్పిడి ఆచరించండి
• పచ్చి ఎరువు పంటలను ఉపయోగించండి

📊 **పోషక నిర్వహణ:**
• నేల పరీక్ష ఆధారంగా ఎరువులు వేయండి
• సేంద్రీయ సవరణలను ఉపయోగించండి

💧 **కోతను నిరోధించడం:**
• వాలులపై కాంటౌర్ వ్యవసాయం
• వృక్ష ఆవరణను నిర్వహించండి`,

        hi: `**मृदा स्वास्थ्य प्रबंधन**

🌱 **मिट्टी परीक्षण:**
• हर 2-3 साल में मिट्टी की जांच करें
• मुख्य पैरामीटर: pH, N, P, K, जैविक पदार्थ
• अधिकांश फसलों के लिए इष्टतम pH: 6.0-7.5

🌿 **मिट्टी के स्वास्थ्य में सुधार:**
• जैविक पदार्थ जोड़ें (खाद, FYM)
• फसल चक्र अपनाएं
• हरी खाद फसलों का उपयोग करें

📊 **पोषक तत्व प्रबंधन:**
• मिट्टी परीक्षण के आधार पर उर्वरक डालें
• जैविक संशोधनों का उपयोग करें

💧 **कटाव रोकना:**
• ढलानों पर समोच्च खेती
• वनस्पति आवरण बनाए रखें`,

        ta: `**மண் ஆரோக்கிய மேலாண்மை**

🌱 **மண் சோதனை:**
• ஒவ்வொரு 2-3 வருடங்களுக்கு மண்ணை சோதிக்கவும்
• முக்கிய அளவுருக்கள்: pH, N, P, K, கரிமப் பொருள்
• பெரும்பாலான பயிர்களுக்கு உகந்த pH: 6.0-7.5

🌿 **மண் ஆரோக்கியத்தை மேம்படுத்துதல்:**
• கரிமப் பொருட்களை சேர்க்கவும் (உரம், FYM)
• பயிர் சுழற்சியைப் பின்பற்றவும்
• பசுந்தாள் உர பயிர்களைப் பயன்படுத்தவும்

📊 **ஊட்டச்சத்து மேலாண்மை:**
• மண் சோதனையின் அடிப்படையில் உரங்களைப் பயன்படுத்தவும்
• கரிம மாற்றங்களைப் பயன்படுத்தவும்

💧 **அரிப்பைத் தடுத்தல்:**
• சாய்வுகளில் விளிம்பு விவசாயம்
• தாவர உறையைப் பராமரிக்கவும்`
    };

    return responses[language] || responses['en'];
}

function getGreeting(language) {
    const greetings = {
        en: `Hello! 👋 Welcome to AgriVerse AI Voice Assistant. 

I'm here to help you with all your farming needs in your preferred language. I can assist you with:

• Crop recommendations and advisory
• Disease diagnosis and treatment
• Weather forecasts and alerts
• Market price information
• Fertilizer and irrigation guidance
• Pest control solutions
• Soil management tips

How can I help you today?`,

        te: `నమస్తే! 👋 AgriVerse AI వాయిస్ అసిస్టెంట్‌కు స్వాగతం.

మీ అన్ని వ్యవసాయ అవసరాలలో సహాయం చేయడానికి నేను ఇక్కడ ఉన్నాను. నేను మీకు ఇలా సహాయం చేయగలను:

• పంట సిఫార్సులు మరియు సలహా
• వ్యాధి నిర్ధారణ మరియు చికిత్స
• వాతావరణ అంచనాలు మరియు హెచ్చరికలు
• మార్కెట్ ధర సమాచారం
• ఎరువు మరియు నీటిపారుదల మార్గదర్శకత్వం
• తెగులు నియంత్రణ పరిష్కారాలు
• నేల నిర్వహణ చిట్కాలు

ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?`,

        hi: `नमस्ते! 👋 AgriVerse AI वॉयस असिस्टेंट में आपका स्वागत है।

मैं आपकी सभी कृषि जरूरतों में मदद करने के लिए यहां हूं। मैं आपकी मदद कर सकता हूं:

• फसल सिफारिशें और सलाह
• रोग निदान और उपचार
• मौसम पूर्वानुमान और अलर्ट
• बाजार मूल्य जानकारी
• उर्वरक और सिंचाई मार्गदर्शन
• कीट नियंत्रण समाधान
• मिट्टी प्रबंधन सुझाव

आज मैं आपकी कैसे मदद कर सकता हूं?`,

        ta: `வணக்கம்! 👋 AgriVerse AI குரல் உதவியாளருக்கு வரவேற்கிறோம்.

உங்கள் அனைத்து விவசாய தேவைகளிலும் உங்களுக்கு உதவ நான் இங்கே இருக்கிறேன். நான் உங்களுக்கு உதவ முடியும்:

• பயிர் பரிந்துரைகள் மற்றும் ஆலோசனை
• நோய் கண்டறிதல் மற்றும் சிகிச்சை
• வானிலை முன்னறிவிப்புகள் மற்றும் எச்சரிக்கைகள்
• சந்தை விலை தகவல்
• உர மற்றும் பாசன வழிகாட்டுதல்
• பூச்சி கட்டுப்பாடு தீர்வுகள்
• மண் மேலாண்மை குறிப்புகள்

இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?`
    };

    return greetings[language] || greetings['en'];
}

function getHelp(language) {
    const helpTexts = {
        en: `**How to Use Voice Assistant**

🎤 **Voice Modes:**
• Speech-to-Speech: Speak and listen
• Text-to-Text: Type and read
• Speech-to-Text: Speak and read
• Text-to-Speech: Type and listen

🌐 **Supported Languages:**
• English, Telugu, Hindi, Tamil

💡 **Tips for Best Results:**
• Speak clearly and at normal pace
• Use simple questions
• Provide context when needed
• Try the quick prompt buttons

📞 **Need More Help?**
Contact support or visit our help center for detailed guides.`,

        te: `**వాయిస్ అసిస్టెంట్ ఎలా ఉపయోగించాలి**

🎤 **వాయిస్ మోడ్‌లు:**
• Speech-to-Speech: మాట్లాడండి మరియు వినండి
• Text-to-Text: టైప్ చేసి చదవండి
• Speech-to-Text: మాట్లాడండి మరియు చదవండి
• Text-to-Speech: టైప్ చేసి వినండి

🌐 **మద్దతు ఉన్న భాషలు:**
• ఆంగ్లం, తెలుగు, హిందీ, తమిళం

💡 **ఉత్తమ ఫలితాల కోసం చిట్కాలు:**
• స్పష్టంగా మరియు సాధారణ వేగంతో మాట్లాడండి
• సరళమైన ప్రశ్నలను ఉపయోగించండి
• అవసరమైనప్పుడు సందర్భాన్ని అందించండి`,

        hi: `**वॉयस असिस्टेंट का उपयोग कैसे करें**

🎤 **वॉयस मोड:**
• Speech-to-Speech: बोलें और सुनें
• Text-to-Text: टाइप करें और पढ़ें
• Speech-to-Text: बोलें और पढ़ें
• Text-to-Speech: टाइप करें और सुनें

🌐 **समर्थित भाषाएं:**
• अंग्रेजी, तेलुगू, हिंदी, तमिल

💡 **सर्वोत्तम परिणामों के लिए सुझाव:**
• स्पष्ट और सामान्य गति से बोलें
• सरल प्रश्नों का उपयोग करें
• आवश्यकता होने पर संदर्भ प्रदान करें`,

        ta: `**குரல் உதவியாளரை எவ்வாறு பயன்படுத்துவது**

🎤 **குரல் பயன்முறைகள்:**
• Speech-to-Speech: பேசுங்கள் மற்றும் கேளுங்கள்
• Text-to-Text: தட்டச்சு செய்து படியுங்கள்
• Speech-to-Text: பேசுங்கள் மற்றும் படியுங்கள்
• Text-to-Speech: தட்டச்சு செய்து கேளுங்கள்

🌐 **ஆதரிக்கப்படும் மொழிகள்:**
• ஆங்கிலம், தெலுங்கு, இந்தி, தமிழ்

💡 **சிறந்த முடிவுகளுக்கான குறிப்புகள்:**
• தெளிவாகவும் சாதாரண வேகத்திலும் பேசுங்கள்
• எளிய கேள்விகளைப் பயன்படுத்தவும்
• தேவைப்படும்போது சூழலை வழங்கவும்`
    };

    return helpTexts[language] || helpTexts['en'];
}

function getGeneralResponse(query, language, context) {
    // Contextual general response based on query
    const responses = {
        en: `I understand your question about "${query}". Based on current agricultural practices and available data, I recommend consulting with local agricultural experts for region-specific advice. 

Would you like me to help with:
• Crop recommendations
• Disease identification
• Weather information
• Market prices
• Or something else specific?`,

        te: `"${query}" గురించి మీ ప్రశ్న అర్థమైంది. ప్రస్తుత వ్యవసాయ పద్ధతులు మరియు అందుబాటులో ఉన్న డేటా ఆధారంగా, ప్రాంత-నిర్దిష్ట సలహా కోసం స్థానిక వ్యవసాయ నిపుణులను సంప్రదించమని సిఫార్సు చేస్తున్నాను.

నేను మీకు ఇవి సహాయం చేయాలా:
• పంట సిఫార్సులు
• వ్యాధి గుర్తింపు
• వాతావరణ సమాచారం
• మార్కెట్ ధరలు`,

        hi: `"${query}" के बारे में आपका सवाल समझ आया। वर्तमान कृषि पद्धतियों और उपलब्ध डेटा के आधार पर, मैं क्षेत्र-विशिष्ट सलाह के लिए स्थानीय कृषि विशेषज्ञों से परामर्श करने की सिफारिश करता हूं।

क्या आप चाहेंगे कि मैं मदद करूं:
• फसल सिफारिशें
• रोग पहचान
• मौसम जानकारी
• बाजार कीमतें`,

        ta: `"${query}" பற்றிய உங்கள் கேள்வி புரிந்தது. தற்போதைய விவசாய நடைமுறைகள் மற்றும் கிடைக்கும் தரவுகளின் அடிப்படையில், பிராந்திய-குறிப்பிட்ட ஆலோசனைக்கு உள்ளூர் விவசாய நிபுணர்களை அணுகுமாறு நான் பரிந்துரைக்கிறேன்.

நான் இவற்றில் உதவட்டுமா:
• பயிர் பரிந்துரைகள்
• நோய் அடையாளம்
• வானிலை தகவல்
• சந்தை விலைகள்`
    };

    return responses[language] || responses['en'];
}

/**
 * Translate text between languages
 * In production, integrate with translation API
 */
async function translateText(text, fromLang, toLang) {
    // Mock translation - in production, use Google Translate API or similar
    console.log(`Translating from ${fromLang} to ${toLang}: ${text}`);
    
    // Return original text for now
    // In production, call translation service here
    return text;
}

module.exports = router;
