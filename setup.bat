@echo off
REM AgriVerse AI - Windows Setup Script

echo =========================================
echo   AgriVerse AI - Full Stack Setup
echo =========================================
echo.

REM Check Node.js
echo Checking Node.js installation...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
node -v
echo Node.js found
echo.

REM Check npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm is not installed
    pause
    exit /b 1
)
npm -v
echo npm found
echo.

REM Install backend dependencies
echo =========================================
echo   Installing Backend Dependencies
echo =========================================
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
echo Backend dependencies installed
echo.

REM Create .env if not exists
if not exist .env (
    echo Creating .env file...
    (
        echo PORT=5000
        echo NODE_ENV=development
        echo MONGODB_URI=mongodb://localhost:27017/agriverse_db
        echo JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_2024
        echo JWT_EXPIRE=7d
        echo CORS_ORIGIN=http://localhost:3000
    ) > .env
    echo .env file created
)

cd ..

echo.
echo =========================================
echo   Setup Complete! 
echo =========================================
echo.
echo Next Steps:
echo.
echo 1. Start MongoDB:
echo    net start MongoDB
echo.
echo 2. Start Backend Server (in this window):
echo    cd backend
echo    npm run dev
echo.
echo 3. Start Frontend (in a NEW command prompt):
echo    cd frontend
echo    npx serve -p 3000
echo.
echo 4. Open browser:
echo    http://localhost:3000
echo.
echo =========================================
echo   Ready to Start!
echo =========================================
echo.
pause
