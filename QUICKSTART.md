# 🚀 QUICK START GUIDE

## For Windows Users

### 1. Prerequisites
- Install Node.js from https://nodejs.org/ (v14+)
- Install MongoDB from https://www.mongodb.com/try/download/community

### 2. Run Setup
Double-click `setup.bat` to install dependencies

### 3. Start MongoDB
```cmd
net start MongoDB
```

### 4. Start Backend (Terminal 1)
```cmd
cd backend
npm run dev
```
Backend will run on http://localhost:5000

### 5. Start Frontend (Terminal 2)
```cmd
cd frontend
npx serve -p 3000
```
Frontend will run on http://localhost:3000

### 6. Open Browser
Go to: http://localhost:3000

---

## For macOS/Linux Users

### 1. Prerequisites
```bash
# Install Node.js (if not installed)
# macOS: brew install node
# Ubuntu: sudo apt install nodejs npm

# Install MongoDB
# macOS: brew install mongodb-community
# Ubuntu: sudo apt install mongodb
```

### 2. Run Setup
```bash
chmod +x setup.sh
./setup.sh
```

### 3. Start MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 4. Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```

### 5. Start Frontend (Terminal 2)
```bash
cd frontend
npx serve -p 3000
# or
python3 -m http.server 3000
```

### 6. Open Browser
Go to: http://localhost:3000

---

## Test the Application

### Register a New User
1. Click "Get Started" or go to Register page
2. Fill in details:
   - Name: Your Name
   - Email: test@example.com
   - Password: password123
   - Phone: 9876543210
   - Role: Farmer or Buyer
3. Click Register

### Login
1. Use registered credentials
2. You'll be redirected to Dashboard

### Try Features
- **Dashboard**: View crops and statistics
- **Disease Detection**: Upload crop images
- **Market Forecast**: Check prices and predictions
- **Marketplace**: Browse or create listings
- **Compost System**: Get recommendations

---

## Troubleshooting

### Backend won't start
- Check if MongoDB is running
- Verify .env file exists in backend folder
- Check if port 5000 is available

### Frontend won't connect to backend
- Make sure backend is running on port 5000
- Check browser console for errors
- Clear localStorage: `localStorage.clear()`

### MongoDB connection error
```bash
# Start MongoDB manually
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

---

## Default Test Accounts

After registering, you can create test accounts:

**Farmer:**
- Email: farmer@test.com
- Password: password123

**Buyer:**
- Email: buyer@test.com
- Password: password123

---

## API Documentation

Backend API runs on: http://localhost:5000/api

Health Check: http://localhost:5000/api/health

Full API docs in: `backend/README.md`

---

## Project Structure

```
fullstack-project/
├── backend/          # Node.js + Express + MongoDB
│   ├── models/      # Database schemas
│   ├── routes/      # API endpoints
│   ├── middleware/  # Auth & validation
│   └── server.js    # Entry point
│
├── frontend/        # HTML + CSS + JavaScript
│   ├── js/          # Frontend logic
│   ├── css/         # Styles
│   └── *.html       # Pages
│
├── setup.sh         # Linux/macOS setup
├── setup.bat        # Windows setup
└── README.md        # Full documentation
```

---

## Need Help?

1. Check `README.md` for detailed documentation
2. See `backend/README.md` for API details
3. Review browser console for frontend errors
4. Check terminal logs for backend errors

---

**Ready to code! 🎉**
