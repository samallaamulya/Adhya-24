# AgriVerse Voice Assistant - Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      USER INTERFACE LAYER                        │
│                                                                  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐│
│  │  Speech ⇄  │  │  Text ⇄   │  │ Speech →  │  │  Text →   ││
│  │   Speech   │  │    Text    │  │   Text     │  │  Speech   ││
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘│
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │   Language Selector: EN | TE | HI | TA                   │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   VOICE ASSISTANT CLASS                          │
│                  (voice-assistant.js)                            │
│                                                                  │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │  Configuration   │    │  State Manager   │                  │
│  │  - Languages     │    │  - Current Mode  │                  │
│  │  - Modes         │    │  - Current Lang  │                  │
│  │  - API URLs      │    │  - Listening     │                  │
│  └──────────────────┘    └──────────────────┘                  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            Web Speech API Integration                     │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐       │  │
│  │  │ SpeechRecognition  │  │  SpeechSynthesis    │       │  │
│  │  │  - Voice Input     │  │  - Voice Output     │       │  │
│  │  │  - Language detect │  │  - Multi-lang TTS   │       │  │
│  │  │  - Interim results │  │  - Voice selection  │       │  │
│  │  └─────────────────────┘  └─────────────────────┘       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              UI Management Layer                          │  │
│  │  - Mode Selector UI                                       │  │
│  │  - Language Pills UI                                      │  │
│  │  - Chat Interface                                         │  │
│  │  - Status Updates                                         │  │
│  │  - Audio Controls                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API COMMUNICATION                            │
│                                                                  │
│  POST /api/voice/query                                          │
│  {                                                               │
│    "query": "What fertilizer?",                                 │
│    "language": "en",                                            │
│    "mode": "speech-to-speech",                                  │
│    "context": [previous messages]                               │
│  }                                                               │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER (Express.js)                   │
│                       (server.js)                                │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  Voice Routes                             │  │
│  │              (routes/voice.js)                            │  │
│  │                                                            │  │
│  │  ┌─────────────────────────────────────────────────────┐ │  │
│  │  │  Query Processing Pipeline                          │ │  │
│  │  │                                                      │ │  │
│  │  │  1. Input: Query + Language + Mode + Context       │ │  │
│  │  │            ▼                                         │ │  │
│  │  │  2. Intent Detection                                │ │  │
│  │  │     - Fertilizer recommendation                     │ │  │
│  │  │     - Weather forecast                              │ │  │
│  │  │     - Market price                                  │ │  │
│  │  │     - Disease treatment                             │ │  │
│  │  │     - Crop advisory                                 │ │  │
│  │  │     - Irrigation schedule                           │ │  │
│  │  │     - Pest control                                  │ │  │
│  │  │     - Soil management                               │ │  │
│  │  │            ▼                                         │ │  │
│  │  │  3. Entity Extraction                               │ │  │
│  │  │     - Crops mentioned                               │ │  │
│  │  │     - Time references                               │ │  │
│  │  │     - Diseases                                       │ │  │
│  │  │     - Fertilizers                                    │ │  │
│  │  │            ▼                                         │ │  │
│  │  │  4. Context Analysis                                │ │  │
│  │  │     - Previous messages                             │ │  │
│  │  │     - User history                                  │ │  │
│  │  │     - Session data                                  │ │  │
│  │  │            ▼                                         │ │  │
│  │  │  5. Response Generation                             │ │  │
│  │  │     - Language-specific                             │ │  │
│  │  │     - Context-aware                                 │ │  │
│  │  │     - Formatted output                              │ │  │
│  │  │            ▼                                         │ │  │
│  │  │  6. Output: JSON Response                           │ │  │
│  │  └─────────────────────────────────────────────────────┘ │  │
│  │                                                            │  │
│  │  Response Generators:                                      │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │ Fertilizer   │  │   Weather    │  │  Market      │   │  │
│  │  │ Recommender  │  │   Forecast   │  │  Prices      │   │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │   Disease    │  │   Crop       │  │ Irrigation   │   │  │
│  │  │  Treatment   │  │  Advisory    │  │  Schedule    │   │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │
│  │  ┌──────────────┐  ┌──────────────┐                     │  │
│  │  │    Pest      │  │     Soil     │                     │  │
│  │  │   Control    │  │  Management  │                     │  │
│  │  └──────────────┘  └──────────────┘                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                  │
│                                                                  │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │   LocalStorage   │    │    MongoDB       │                  │
│  │  - Conversation  │    │  - User Data     │                  │
│  │    History       │    │  - Analytics     │                  │
│  │  - Preferences   │    │  - Feedback      │                  │
│  └──────────────────┘    └──────────────────┘                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. Speech-to-Speech Mode

```
User speaks
    ▼
┌─────────────────────┐
│ Browser Microphone  │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ SpeechRecognition   │ ─── Converts audio to text
│      API            │     in selected language
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Display transcript  │
│ in chat UI          │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ POST to backend     │ ─── { query, language, mode }
│ /api/voice/query    │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Backend processes   │ ─── Intent detection
│ query               │     Entity extraction
└─────────────────────┘     Response generation
    ▼
┌─────────────────────┐
│ Return JSON         │ ─── { response, language }
│ response            │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Display in chat     │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ SpeechSynthesis API │ ─── Converts text to audio
│ speaks response     │     in selected language
└─────────────────────┘
    ▼
User hears response
```

### 2. Text-to-Text Mode

```
User types
    ▼
┌─────────────────────┐
│ Text input field    │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Display in chat UI  │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ POST to backend     │
│ /api/voice/query    │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Backend processes   │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Return response     │
└─────────────────────┘
    ▼
┌─────────────────────┐
│ Display in chat     │
└─────────────────────┘
    ▼
User reads response
(No audio playback)
```

## Component Interaction

```
┌────────────────────────────────────────────────────────────┐
│                      USER ACTIONS                           │
│                                                             │
│  Click Mode    Change      Click Mic    Type Text          │
│   Button     Language                                       │
│     │            │            │            │                │
│     └────────────┴────────────┴────────────┘                │
│                      ▼                                       │
│              VoiceAssistant Class                           │
└────────────────────────────────────────────────────────────┘
                       ▼
┌────────────────────────────────────────────────────────────┐
│                  STATE UPDATES                              │
│                                                             │
│  this.state.currentMode = newMode                          │
│  this.state.currentLanguage = newLang                      │
│  this.state.isListening = true/false                       │
└────────────────────────────────────────────────────────────┘
                       ▼
┌────────────────────────────────────────────────────────────┐
│                   UI UPDATES                                │
│                                                             │
│  - Highlight active mode button                            │
│  - Update language pill styling                            │
│  - Show/hide microphone button                             │
│  - Enable/disable text input                               │
│  - Update status message                                   │
│  - Animate microphone (if listening)                       │
└────────────────────────────────────────────────────────────┘
```

## Language Processing Flow

```
Input: "What fertilizer should I use?"
Language: English

    ▼
┌─────────────────────────────────────┐
│  Normalize Query                    │
│  → "what fertilizer should i use"   │
└─────────────────────────────────────┘
    ▼
┌─────────────────────────────────────┐
│  Intent Detection                   │
│  Keywords: "fertilizer"             │
│  → Intent: fertilizer_recommendation│
└─────────────────────────────────────┘
    ▼
┌─────────────────────────────────────┐
│  Entity Extraction                  │
│  Crops: []                          │
│  Time: null                         │
└─────────────────────────────────────┘
    ▼
┌─────────────────────────────────────┐
│  Response Generation                │
│  Function: getFertilizerRecommend() │
│  Language: English                  │
└─────────────────────────────────────┘
    ▼
Output: "For optimal crop growth, I recommend..."
```

## Multi-Language Response System

```
┌──────────────────────────────────────────────────────────────┐
│              Response Generator Functions                     │
│                                                               │
│  getFertilizerRecommendation(entities, language)             │
│         │                                                     │
│         ├─── if (language === 'en') → English response       │
│         ├─── if (language === 'te') → Telugu response        │
│         ├─── if (language === 'hi') → Hindi response         │
│         └─── if (language === 'ta') → Tamil response         │
│                                                               │
│  Each response includes:                                      │
│  - Structured information                                     │
│  - Native language content                                    │
│  - Emojis for visual cues                                     │
│  - Formatted text (bold, lists)                              │
└──────────────────────────────────────────────────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│                                                              │
│  Core Technologies:                                          │
│  ├─ HTML5                                                    │
│  ├─ CSS3 (Custom animations, Grid, Flexbox)                 │
│  ├─ Vanilla JavaScript (ES6+)                               │
│  └─ Web Speech API                                           │
│      ├─ SpeechRecognition (Voice input)                     │
│      └─ SpeechSynthesis (Voice output)                      │
│                                                              │
│  Libraries:                                                  │
│  └─ Font Awesome (Icons)                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                         BACKEND                              │
│                                                              │
│  Core Technologies:                                          │
│  ├─ Node.js                                                  │
│  ├─ Express.js (API server)                                 │
│  ├─ MongoDB (Database)                                       │
│  └─ Mongoose (ODM)                                           │
│                                                              │
│  Middleware:                                                 │
│  ├─ CORS                                                     │
│  ├─ Body Parser                                              │
│  └─ Authentication (JWT ready)                               │
└─────────────────────────────────────────────────────────────┘
```

## File Size Summary

```
Frontend Assets:
├── voice-assistant.js     30 KB  (Core logic)
├── voice-assistant.css    14 KB  (Styling)
└── voice-assistant.html    8 KB  (Structure)
                          ────────
                           52 KB  Total Frontend Code

Backend Assets:
├── routes/voice.js        31 KB  (API routes)
└── server.js              ~5 KB  (Server config)
                          ────────
                           36 KB  Total Backend Code

Documentation:
├── README_VOICE_ASSISTANT.md  10 KB
├── TESTING_GUIDE.md           10 KB
├── UPGRADE_SUMMARY.md         12 KB
└── ARCHITECTURE.md             8 KB
                              ────────
                               40 KB  Total Documentation

TOTAL PROJECT SIZE: ~128 KB (code + docs)
```

---

**Architecture Version:** 2.0
**Last Updated:** February 21, 2026
**Status:** Production Ready ✅
