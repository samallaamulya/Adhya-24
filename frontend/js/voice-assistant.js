// =====================================================
// AgriVerse AI - Advanced Voice Assistant
// Multi-Modal: Speech-to-Speech, Text-to-Text, Speech-to-Text
// Multi-Language Support
// =====================================================

class VoiceAssistant {
    constructor() {
        // Configuration
        this.config = {
            apiBaseUrl: 'http://localhost:5000/api',
            supportedLanguages: {
                'en': { name: 'English', code: 'en-US', voice: 'en-US' },
                'te': { name: 'Telugu', code: 'te-IN', voice: 'te-IN' },
                'hi': { name: 'Hindi', code: 'hi-IN', voice: 'hi-IN' },
                'ta': { name: 'Tamil', code: 'ta-IN', voice: 'ta-IN' }
            },
            modes: {
                SPEECH_TO_SPEECH: 'speech-to-speech',
                TEXT_TO_TEXT: 'text-to-text',
                SPEECH_TO_TEXT: 'speech-to-text',
                TEXT_TO_SPEECH: 'text-to-speech'
            }
        };

        // State
        this.state = {
            currentLanguage: 'en',
            currentMode: this.config.modes.SPEECH_TO_SPEECH,
            isListening: false,
            isSpeaking: false,
            isProcessing: false,
            conversationHistory: []
        };

        // Web Speech API
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.voices = [];

        // DOM Elements
        this.elements = {};

        // Initialize
        this.init();
    }

    // =====================================================
    // Initialization
    // =====================================================
    init() {
        this.initDOMElements();
        this.initSpeechRecognition();
        this.initSpeechSynthesis();
        this.initEventListeners();
        this.loadConversationHistory();
        this.updateUIForMode();
        console.log('✅ Voice Assistant initialized');
    }

    initDOMElements() {
        this.elements = {
            // Main controls
            micBtn: document.getElementById('voiceMicBtn'),
            pulseRing: document.getElementById('pulseRing'),
            voiceStatus: document.getElementById('voiceStatus'),
            
            // Mode selector
            modeSelector: document.getElementById('modeSelector'),
            modeButtons: document.querySelectorAll('.mode-btn'),
            
            // Language controls
            languageSelect: document.getElementById('voiceLanguageSelect'),
            languagePills: document.querySelectorAll('.language-pill'),
            
            // Chat interface
            chatMessages: document.getElementById('chatMessages'),
            chatInput: document.getElementById('chatInput'),
            sendBtn: document.getElementById('sendBtn'),
            clearChatBtn: document.getElementById('clearChatBtn'),
            
            // Quick prompts
            promptChips: document.querySelectorAll('.prompt-chip'),
            
            // Audio controls
            playButtons: document.querySelectorAll('.btn-play-audio')
        };
    }

    initSpeechRecognition() {
        // Check browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            this.showError('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        
        // Set language
        this.updateRecognitionLanguage();

        // Event handlers
        this.recognition.onstart = () => {
            this.state.isListening = true;
            this.updateUIForListening(true);
            this.updateStatus('Listening... Speak now');
        };

        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            // Show interim results
            if (interimTranscript) {
                this.updateStatus(`Hearing: "${interimTranscript}"`);
            }

            // Process final transcript
            if (finalTranscript) {
                this.handleSpeechInput(finalTranscript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.state.isListening = false;
            this.updateUIForListening(false);
            
            switch(event.error) {
                case 'no-speech':
                    this.updateStatus('No speech detected. Please try again.');
                    break;
                case 'audio-capture':
                    this.showError('No microphone found. Please check your microphone connection.');
                    break;
                case 'not-allowed':
                    this.showError('Microphone access denied. Please allow microphone access in browser settings.');
                    break;
                default:
                    this.updateStatus('Error occurred. Please try again.');
            }
        };

        this.recognition.onend = () => {
            this.state.isListening = false;
            this.updateUIForListening(false);
            
            if (!this.state.isProcessing) {
                this.updateStatus('Tap the microphone to start speaking');
            }
        };
    }

    initSpeechSynthesis() {
        // Load available voices
        const loadVoices = () => {
            this.voices = this.synthesis.getVoices();
            console.log(`✅ Loaded ${this.voices.length} voices`);
        };

        loadVoices();
        
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = loadVoices;
        }
    }

    initEventListeners() {
        // Microphone button
        if (this.elements.micBtn) {
            this.elements.micBtn.addEventListener('click', () => this.toggleVoiceInput());
        }

        // Mode selector buttons
        this.elements.modeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.changeMode(mode);
            });
        });

        // Language selector
        if (this.elements.languageSelect) {
            this.elements.languageSelect.addEventListener('change', (e) => {
                this.changeLanguage(e.target.value);
            });
        }

        // Language pills
        this.elements.languagePills.forEach(pill => {
            pill.addEventListener('click', (e) => {
                const lang = e.currentTarget.dataset.lang;
                this.changeLanguage(lang);
            });
        });

        // Text input
        if (this.elements.chatInput) {
            this.elements.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleTextInput();
                }
            });
        }

        // Send button
        if (this.elements.sendBtn) {
            this.elements.sendBtn.addEventListener('click', () => this.handleTextInput());
        }

        // Clear chat button
        if (this.elements.clearChatBtn) {
            this.elements.clearChatBtn.addEventListener('click', () => this.clearChat());
        }

        // Quick prompt chips
        this.elements.promptChips.forEach(chip => {
            chip.addEventListener('click', (e) => {
                const prompt = e.currentTarget.textContent.trim();
                this.handleQuickPrompt(prompt);
            });
        });
    }

    // =====================================================
    // Mode Management
    // =====================================================
    changeMode(mode) {
        this.state.currentMode = mode;
        
        // Update UI
        this.elements.modeButtons.forEach(btn => {
            if (btn.dataset.mode === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        this.updateUIForMode();
        this.updateStatus(this.getModeDescription(mode));
        
        console.log(`Mode changed to: ${mode}`);
    }

    updateUIForMode() {
        const mode = this.state.currentMode;
        
        // Show/hide microphone button
        const showMic = mode === this.config.modes.SPEECH_TO_SPEECH || 
                       mode === this.config.modes.SPEECH_TO_TEXT;
        
        if (this.elements.micBtn) {
            this.elements.micBtn.style.display = showMic ? 'flex' : 'none';
        }
        
        // Enable/disable text input
        const enableTextInput = mode === this.config.modes.TEXT_TO_TEXT || 
                               mode === this.config.modes.TEXT_TO_SPEECH;
        
        if (this.elements.chatInput) {
            this.elements.chatInput.disabled = !enableTextInput;
            this.elements.chatInput.placeholder = enableTextInput 
                ? 'Type your question here...' 
                : 'Use voice input for this mode';
        }
    }

    getModeDescription(mode) {
        const descriptions = {
            [this.config.modes.SPEECH_TO_SPEECH]: '🎤 Speak and listen to AI responses',
            [this.config.modes.TEXT_TO_TEXT]: '⌨️ Type and read AI responses',
            [this.config.modes.SPEECH_TO_TEXT]: '🎤 Speak and read AI responses',
            [this.config.modes.TEXT_TO_SPEECH]: '⌨️ Type and listen to AI responses'
        };
        return descriptions[mode] || 'Select a mode';
    }

    // =====================================================
    // Language Management
    // =====================================================
    changeLanguage(langCode) {
        if (!this.config.supportedLanguages[langCode]) {
            console.error(`Unsupported language: ${langCode}`);
            return;
        }

        this.state.currentLanguage = langCode;
        
        // Update recognition language
        this.updateRecognitionLanguage();
        
        // Update UI
        this.elements.languagePills.forEach(pill => {
            if (pill.dataset.lang === langCode) {
                pill.classList.add('active');
            } else {
                pill.classList.remove('active');
            }
        });

        if (this.elements.languageSelect) {
            this.elements.languageSelect.value = langCode;
        }

        // Update quick prompts
        this.updateQuickPromptsForLanguage(langCode);
        
        const langName = this.config.supportedLanguages[langCode].name;
        this.showNotification(`Language changed to ${langName}`, 'success');
        
        console.log(`Language changed to: ${langCode}`);
    }

    updateRecognitionLanguage() {
        if (this.recognition) {
            const langConfig = this.config.supportedLanguages[this.state.currentLanguage];
            this.recognition.lang = langConfig.code;
        }
    }

    updateQuickPromptsForLanguage(langCode) {
        const prompts = {
            'en': [
                'What fertilizer should I use?',
                'Will it rain tomorrow?',
                "What's the rice price today?",
                'How to treat crop disease?'
            ],
            'te': [
                'నేను ఏ ఎరువు ఉపయోగించాలి?',
                'రేపు వర్షం పడుతుందా?',
                'ఈరోజు బియ్యం ధర ఎంత?',
                'పంట వ్యాధికి చికిత్స ఎలా చేయాలి?'
            ],
            'hi': [
                'मुझे कौन सा खाद उपयोग करना चाहिए?',
                'क्या कल बारिश होगी?',
                'आज चावल की कीमत क्या है?',
                'फसल की बीमारी का इलाज कैसे करें?'
            ],
            'ta': [
                'நான் எந்த உரத்தை பயன்படுத்த வேண்டும்?',
                'நாளை மழை பெய்யுமா?',
                'இன்று அரிசி விலை என்ன?',
                'பயிர் நோய்க்கு எப்படி சிகிச்சை அளிப்பது?'
            ]
        };

        const langPrompts = prompts[langCode] || prompts['en'];
        
        this.elements.promptChips.forEach((chip, index) => {
            if (langPrompts[index]) {
                const icon = chip.querySelector('i');
                chip.textContent = langPrompts[index];
                if (icon) {
                    chip.prepend(icon);
                }
            }
        });
    }

    // =====================================================
    // Voice Input/Output
    // =====================================================
    toggleVoiceInput() {
        if (this.state.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (!this.recognition) {
            this.showError('Speech recognition is not available');
            return;
        }

        try {
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
            if (error.name === 'InvalidStateError') {
                // Already started, stop and restart
                this.recognition.stop();
                setTimeout(() => this.recognition.start(), 100);
            }
        }
    }

    stopListening() {
        if (this.recognition && this.state.isListening) {
            this.recognition.stop();
        }
    }

    speak(text, callback) {
        if (!this.synthesis) {
            console.error('Speech synthesis not available');
            if (callback) callback();
            return;
        }

        // Cancel any ongoing speech
        this.synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Select appropriate voice
        const langConfig = this.config.supportedLanguages[this.state.currentLanguage];
        const voice = this.voices.find(v => v.lang.startsWith(langConfig.voice)) || this.voices[0];
        
        if (voice) {
            utterance.voice = voice;
        }
        
        utterance.lang = langConfig.code;
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => {
            this.state.isSpeaking = true;
            this.updateStatus('🔊 Speaking...');
        };

        utterance.onend = () => {
            this.state.isSpeaking = false;
            this.updateStatus('Tap the microphone to start speaking');
            if (callback) callback();
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            this.state.isSpeaking = false;
            if (callback) callback();
        };

        this.synthesis.speak(utterance);
    }

    stopSpeaking() {
        if (this.synthesis) {
            this.synthesis.cancel();
            this.state.isSpeaking = false;
        }
    }

    // =====================================================
    // Input Handlers
    // =====================================================
    async handleSpeechInput(transcript) {
        console.log('Speech input:', transcript);
        
        this.addMessageToChat('user', transcript);
        
        // Process based on mode
        const mode = this.state.currentMode;
        const shouldSpeak = mode === this.config.modes.SPEECH_TO_SPEECH || 
                          mode === this.config.modes.TEXT_TO_SPEECH;
        
        await this.processQuery(transcript, shouldSpeak);
    }

    async handleTextInput() {
        const input = this.elements.chatInput.value.trim();
        
        if (!input) return;
        
        console.log('Text input:', input);
        
        this.addMessageToChat('user', input);
        this.elements.chatInput.value = '';
        
        // Process based on mode
        const mode = this.state.currentMode;
        const shouldSpeak = mode === this.config.modes.SPEECH_TO_SPEECH || 
                          mode === this.config.modes.TEXT_TO_SPEECH;
        
        await this.processQuery(input, shouldSpeak);
    }

    async handleQuickPrompt(prompt) {
        console.log('Quick prompt:', prompt);
        
        this.addMessageToChat('user', prompt);
        
        // Always speak for quick prompts if in speech mode
        const shouldSpeak = this.state.currentMode === this.config.modes.SPEECH_TO_SPEECH;
        
        await this.processQuery(prompt, shouldSpeak);
    }

    // =====================================================
    // Query Processing
    // =====================================================
    async processQuery(query, shouldSpeak = false) {
        this.state.isProcessing = true;
        this.updateStatus('🤔 Thinking...');
        
        try {
            // Call AI API
            const response = await this.callAIAPI(query);
            
            // Add response to chat
            const messageId = this.addMessageToChat('assistant', response);
            
            // Save to history
            this.saveToHistory(query, response);
            
            // Speak if needed
            if (shouldSpeak) {
                this.speak(response);
            }
            
            this.updateStatus('Tap the microphone to start speaking');
            
        } catch (error) {
            console.error('Error processing query:', error);
            const errorMsg = 'Sorry, I encountered an error. Please try again.';
            this.addMessageToChat('assistant', errorMsg);
            this.showError(errorMsg);
        } finally {
            this.state.isProcessing = false;
        }
    }

    async callAIAPI(query) {
        try {
            const response = await fetch(`${this.config.apiBaseUrl}/voice/query`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify({
                    query: query,
                    language: this.state.currentLanguage,
                    mode: this.state.currentMode,
                    context: this.getRecentContext()
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();
            return data.response || data.message || 'No response from AI';
            
        } catch (error) {
            console.error('API call error:', error);
            
            // Fallback to mock response for demo
            return this.getMockResponse(query);
        }
    }

    getMockResponse(query) {
        // Simple mock responses for demo
        const responses = {
            'en': {
                'fertilizer': 'For rice cultivation, I recommend using NPK fertilizer in a ratio of 4:2:1. Apply 120 kg Urea, 100 kg DAP, and 60 kg Muriate of Potash per hectare.',
                'weather': 'According to the forecast, there is a 70% chance of rainfall tomorrow. Temperature will be between 25-32°C with moderate humidity.',
                'price': 'Current rice market price is ₹2,450 per quintal. This is 5% higher than last week due to increased demand.',
                'disease': 'For common crop diseases like leaf blight, use a fungicide like Mancozeb at 2g per liter of water. Spray early morning or evening.'
            },
            'te': {
                'fertilizer': 'వరి సాగుకు NPK ఎరువు 4:2:1 నిష్పత్తిలో ఉపయోగించండి. హెక్టారుకు 120 కేజీ యూరియా, 100 కేజీ DAP మరియు 60 కేజీ పొటాష్ వేయండి.',
                'weather': 'రేపు 70% వర్షపాత అవకాశం ఉంది. ఉష్ణోగ్రత 25-32°C మధ్య ఉంటుంది.',
                'price': 'ప్రస్తుత బియ్యం మార్కెట్ ధర క్వింటాల్‌కు ₹2,450. గత వారం కంటే 5% ఎక్కువ.',
                'disease': 'ఆకు తెగులుకు మాంకోజెబ్ శిలీంద్ర నాశిని లీటరు నీటికి 2 గ్రాములు వేయండి.'
            },
            'hi': {
                'fertilizer': 'चावल की खेती के लिए NPK उर्वरक 4:2:1 के अनुपात में उपयोग करें। प्रति हेक्टेयर 120 किलो यूरिया, 100 किलो DAP और 60 किलो पोटाश डालें।',
                'weather': 'कल 70% बारिश की संभावना है। तापमान 25-32°C के बीच रहेगा।',
                'price': 'वर्तमान चावल बाजार मूल्य ₹2,450 प्रति क्विंटल है। पिछले हफ्ते से 5% अधिक।',
                'disease': 'पत्ती झुलसा के लिए मैंकोजेब फफूंदनाशक का प्रयोग करें, प्रति लीटर पानी में 2 ग्राम।'
            },
            'ta': {
                'fertilizer': 'அரிசி பயிரிடுவதற்கு NPK உரம் 4:2:1 விகிதத்தில் பயன்படுத்தவும். ஹெக்டேருக்கு 120 கிலோ யூரியா, 100 கிலோ DAP மற்றும் 60 கிலோ பொட்டாஷ் போடவும்.',
                'weather': 'நாளை 70% மழைப்பொழிவு வாய்ப்பு உள்ளது. வெப்பநிலை 25-32°C இடையே இருக்கும்.',
                'price': 'தற்போதைய அரிசி சந்தை விலை குவிண்டாலுக்கு ₹2,450. கடந்த வாரத்தை விட 5% அதிகம்.',
                'disease': 'இலை தீய்மானத்திற்கு மேன்கோசெப் பூஞ்சைக் கொல்லியைப் பயன்படுத்தவும், லிட்டர் நீருக்கு 2 கிராம்.'
            }
        };

        const langResponses = responses[this.state.currentLanguage] || responses['en'];
        const queryLower = query.toLowerCase();
        
        // Match keywords
        if (queryLower.includes('fertil') || queryLower.includes('ఎరువు') || queryLower.includes('उर्वरक') || queryLower.includes('உரம்')) {
            return langResponses['fertilizer'];
        } else if (queryLower.includes('rain') || queryLower.includes('weather') || queryLower.includes('వర్షం') || queryLower.includes('बारिश') || queryLower.includes('மழை')) {
            return langResponses['weather'];
        } else if (queryLower.includes('price') || queryLower.includes('ధర') || queryLower.includes('मूल्य') || queryLower.includes('விலை')) {
            return langResponses['price'];
        } else if (queryLower.includes('disease') || queryLower.includes('వ్యాధి') || queryLower.includes('बीमारी') || queryLower.includes('நோய்')) {
            return langResponses['disease'];
        }
        
        // Default response
        const defaultResponses = {
            'en': 'I understand your question about farming. Let me provide you with detailed information based on best agricultural practices and current data.',
            'te': 'వ్యవసాయం గురించి మీ ప్రశ్న అర్థమైంది. ఉత్తమ వ్యవసాయ పద్ధతులు మరియు ప్రస్తుత డేటా ఆధారంగా వివరణాత్మక సమాచారం అందిస్తాను.',
            'hi': 'खेती के बारे में आपका सवाल समझ आया। मैं सर्वोत्तम कृषि पद्धतियों और वर्तमान डेटा के आधार पर विस्तृत जानकारी प्रदान करता हूं।',
            'ta': 'விவசாயம் பற்றிய உங்கள் கேள்வி புரிந்தது. சிறந்த விவசாய முறைகள் மற்றும் தற்போதைய தரவுகளின் அடிப்படையில் விரிவான தகவல்களை வழங்குகிறேன்.'
        };
        
        return defaultResponses[this.state.currentLanguage] || defaultResponses['en'];
    }

    // =====================================================
    // Chat UI
    // =====================================================
    addMessageToChat(role, text) {
        const messageId = `msg-${Date.now()}`;
        const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${role}`;
        messageDiv.id = messageId;
        
        if (role === 'assistant') {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-name">AgriVerse AI</span>
                        <span class="message-time">${time}</span>
                    </div>
                    <div class="message-text">${this.formatMessageText(text)}</div>
                    <button class="btn-play-audio" onclick="voiceAssistant.speakMessage('${messageId}')">
                        <i class="fas fa-volume-up"></i>
                        Play Response
                    </button>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-name">You</span>
                        <span class="message-time">${time}</span>
                    </div>
                    <div class="message-text">${this.formatMessageText(text)}</div>
                </div>
                <div class="message-avatar">
                    <i class="fas fa-user"></i>
                </div>
            `;
        }
        
        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        return messageId;
    }

    formatMessageText(text) {
        // Convert line breaks to <br>
        return text.replace(/\n/g, '<br>');
    }

    speakMessage(messageId) {
        const messageDiv = document.getElementById(messageId);
        if (!messageDiv) return;
        
        const textDiv = messageDiv.querySelector('.message-text');
        if (!textDiv) return;
        
        const text = textDiv.textContent;
        this.speak(text);
    }

    clearChat() {
        if (confirm('Are you sure you want to clear the conversation history?')) {
            this.elements.chatMessages.innerHTML = '';
            this.state.conversationHistory = [];
            this.saveConversationHistory();
            this.showNotification('Chat history cleared', 'success');
        }
    }

    scrollToBottom() {
        if (this.elements.chatMessages) {
            this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
        }
    }

    // =====================================================
    // Conversation History
    // =====================================================
    saveToHistory(query, response) {
        this.state.conversationHistory.push({
            query: query,
            response: response,
            timestamp: new Date().toISOString(),
            language: this.state.currentLanguage,
            mode: this.state.currentMode
        });
        
        // Keep only last 50 conversations
        if (this.state.conversationHistory.length > 50) {
            this.state.conversationHistory = this.state.conversationHistory.slice(-50);
        }
        
        this.saveConversationHistory();
    }

    getRecentContext(limit = 5) {
        return this.state.conversationHistory
            .slice(-limit)
            .map(item => ({
                query: item.query,
                response: item.response
            }));
    }

    loadConversationHistory() {
        try {
            const saved = localStorage.getItem('agriverse_voice_history');
            if (saved) {
                this.state.conversationHistory = JSON.parse(saved);
            }
        } catch (error) {
            console.error('Error loading conversation history:', error);
        }
    }

    saveConversationHistory() {
        try {
            localStorage.setItem('agriverse_voice_history', 
                JSON.stringify(this.state.conversationHistory));
        } catch (error) {
            console.error('Error saving conversation history:', error);
        }
    }

    // =====================================================
    // UI Updates
    // =====================================================
    updateUIForListening(isListening) {
        if (this.elements.micBtn) {
            if (isListening) {
                this.elements.micBtn.classList.add('listening');
                this.elements.pulseRing.classList.add('active');
            } else {
                this.elements.micBtn.classList.remove('listening');
                this.elements.pulseRing.classList.remove('active');
            }
        }
    }

    updateStatus(message) {
        if (this.elements.voiceStatus) {
            this.elements.voiceStatus.innerHTML = `<p>${message}</p>`;
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#22c55e' : '#ef4444'};
            color: white;
            border-radius: 0.75rem;
            box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    showError(message) {
        this.showNotification(message, 'error');
        this.updateStatus(`❌ ${message}`);
    }

    // =====================================================
    // Utility Methods
    // =====================================================
    getAuthToken() {
        return localStorage.getItem('agriverse_token') || '';
    }
}

// =====================================================
// Initialize Voice Assistant
// =====================================================
let voiceAssistant;

document.addEventListener('DOMContentLoaded', function() {
    voiceAssistant = new VoiceAssistant();
    console.log('🎤 Voice Assistant ready');
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
