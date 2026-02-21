# AgriVerse AI - Backend API

Comprehensive backend server for AgriVerse AI smart agriculture platform with RESTful API, MongoDB database, and JWT authentication.

## 🚀 Features

### Core Functionality
- ✅ **User Authentication** - Registration, Login, JWT tokens
- ✅ **Crop Management** - CRUD operations for crop tracking
- ✅ **Disease Detection** - AI-powered crop disease identification
- ✅ **Market Prices** - Historical data and LSTM price predictions
- ✅ **Marketplace** - Farmer-buyer direct connection platform
- ✅ **Compost Recommendations** - Soil-based fertilizer suggestions
- ✅ **User Profiles** - Profile management and settings

### Technical Features
- RESTful API architecture
- MongoDB database with Mongoose ODM
- JWT authentication & authorization
- Role-based access control (Farmer, Buyer, Admin)
- Input validation & error handling
- CORS enabled
- Request logging

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🛠️ Installation

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Setup Environment Variables
Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/agriverse_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

### 3. Start MongoDB
Make sure MongoDB is running:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### 4. Run the Server
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Farmer",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "farmer",
  "location": {
    "state": "Telangana",
    "district": "Warangal",
    "village": "Hanamkonda"
  },
  "farmDetails": {
    "landSize": 5,
    "soilType": "black",
    "crops": ["rice", "cotton"]
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "John Farmer",
      "email": "john@example.com",
      "role": "farmer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer YOUR_JWT_TOKEN
```

---

### Crop Management Endpoints

#### Get All Crops (User's crops)
```http
GET /api/crops
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Create Crop
```http
POST /api/crops
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "rice",
  "variety": "Basmati",
  "area": 2.5,
  "sowingDate": "2024-06-01",
  "expectedHarvestDate": "2024-10-15",
  "soilType": "loamy",
  "irrigationType": "drip",
  "expectedYield": 50
}
```

#### Update Crop
```http
PUT /api/crops/:id
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Delete Crop
```http
DELETE /api/crops/:id
Authorization: Bearer YOUR_JWT_TOKEN
```

---

### Disease Detection Endpoints

#### Detect Disease
```http
POST /api/diseases/detect
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "imageUrl": "https://example.com/crop-image.jpg",
  "cropName": "tomato"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Disease detected successfully",
  "data": {
    "detection": {
      "detectedDisease": "Early Blight",
      "confidence": 92.5,
      "severity": "medium",
      "symptoms": ["Dark spots on leaves", "Yellowing"],
      "treatment": {
        "immediate": ["Remove infected leaves"],
        "organic": ["Neem oil spray"],
        "chemical": ["Chlorothalonil"]
      }
    }
  }
}
```

#### Get All Detections
```http
GET /api/diseases
Authorization: Bearer YOUR_JWT_TOKEN
```

---

### Market Price Endpoints

#### Get Market Prices
```http
GET /api/market/prices?crop=rice&state=telangana&limit=50
```

#### Get Price History for Crop
```http
GET /api/market/prices/rice?days=90
```

#### Get Price Prediction (LSTM)
```http
POST /api/market/prices/predict
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "cropName": "wheat",
  "weeks": 8
}
```

---

### Marketplace Endpoints

#### Get All Listings
```http
GET /api/marketplace/listings?crop=wheat&state=punjab&page=1&limit=20
```

#### Create Listing (Farmer only)
```http
POST /api/marketplace/listings
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "cropName": "wheat",
  "variety": "HD-2967",
  "quantity": 100,
  "unit": "quintal",
  "pricePerUnit": 2500,
  "quality": "A",
  "harvestDate": "2024-04-15",
  "location": {
    "state": "Punjab",
    "district": "Ludhiana"
  },
  "description": "Premium quality wheat, organic farming"
}
```

#### Send Inquiry
```http
POST /api/marketplace/listings/:id/inquire
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "message": "I'm interested in buying 50 quintals. What's your best price?"
}
```

#### Get My Listings
```http
GET /api/marketplace/my-listings
Authorization: Bearer YOUR_JWT_TOKEN
```

---

### Compost Recommendation Endpoints

#### Get Compost Recommendation
```http
POST /api/compost/recommend
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "soilType": "clay",
  "cropType": "tomato",
  "area": 3
}
```

---

## 🗄️ Database Schema

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String (required),
  role: Enum ['farmer', 'buyer', 'admin'],
  location: { state, district, village, pincode },
  farmDetails: { landSize, soilType, irrigationType, crops[] },
  verified: Boolean,
  avatar: String,
  language: String
}
```

### Crop Schema
```javascript
{
  user: ObjectId (ref: User),
  name: String,
  area: Number,
  sowingDate: Date,
  expectedHarvestDate: Date,
  status: Enum ['planned', 'sowing', 'growing', 'harvested'],
  soilType: String,
  expectedYield: Number,
  expenses: { seeds, fertilizers, labor, etc. },
  revenue: Number
}
```

## 🔒 Authentication

All protected routes require JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

Get the token from `/api/auth/login` or `/api/auth/register` response.

## 🧪 Testing

Test the API using:
- Postman
- Thunder Client (VS Code extension)
- curl commands

Example curl:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

## 📦 Project Structure

```
backend/
├── models/           # Mongoose schemas
│   ├── User.js
│   ├── Crop.js
│   ├── DiseaseDetection.js
│   ├── MarketPrice.js
│   └── MarketplaceListing.js
├── routes/           # API routes
│   ├── auth.js
│   ├── crops.js
│   ├── diseases.js
│   ├── market.js
│   ├── marketplace.js
│   ├── compost.js
│   └── users.js
├── middleware/       # Custom middleware
│   ├── auth.js
│   └── validator.js
├── server.js        # Express server
├── package.json
└── .env
```

## 🚨 Error Handling

All errors return consistent format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (dev mode only)"
}
```

## 📝 Notes

- Change `JWT_SECRET` in production
- Use MongoDB Atlas for cloud deployment
- Enable HTTPS in production
- Implement rate limiting for production
- Add file upload functionality for images
- Integrate actual AI models for disease detection and price prediction

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License
