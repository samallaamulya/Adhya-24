#!/bin/bash

# AgriVerse AI - Quick Setup Script
# This script automates the setup process

echo "========================================="
echo "  AgriVerse AI - Full Stack Setup"
echo "========================================="
echo ""

# Check Node.js
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14+ from https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js $(node -v) found"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi
echo "✅ npm $(npm -v) found"

# Check MongoDB
echo ""
echo "Checking MongoDB installation..."
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not found in PATH"
    echo "   Please ensure MongoDB is installed and running"
    echo "   Visit: https://www.mongodb.com/try/download/community"
else
    echo "✅ MongoDB found"
fi

# Install backend dependencies
echo ""
echo "========================================="
echo "  Installing Backend Dependencies"
echo "========================================="
cd backend
npm install
echo "✅ Backend dependencies installed"

# Setup environment file
if [ ! -f .env ]; then
    echo ""
    echo "Creating .env file..."
    cat > .env << EOF
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/agriverse_db
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
EOF
    echo "✅ .env file created with random JWT secret"
else
    echo "✅ .env file already exists"
fi

cd ..

# Instructions
echo ""
echo "========================================="
echo "  Setup Complete! 🎉"
echo "========================================="
echo ""
echo "Next Steps:"
echo ""
echo "1. Start MongoDB (if not already running):"
echo "   - Windows: net start MongoDB"
echo "   - macOS: brew services start mongodb-community"
echo "   - Linux: sudo systemctl start mongod"
echo ""
echo "2. Start Backend Server:"
echo "   cd backend"
echo "   npm run dev"
echo "   (Server will run on http://localhost:5000)"
echo ""
echo "3. Start Frontend (in a new terminal):"
echo "   cd frontend"
echo "   npx serve -p 3000"
echo "   (Frontend will run on http://localhost:3000)"
echo ""
echo "4. Open your browser:"
echo "   http://localhost:3000"
echo ""
echo "========================================="
echo "  Happy Coding! 🚀"
echo "========================================="
