@echo off
echo ============================================
echo    InfluMarket - Starting Backend Server
echo ============================================
echo.

cd backend

echo Checking if backend is already running...
netstat -ano | findstr :5000 >nul
if %errorlevel% equ 0 (
    echo Backend is already running on port 5000!
    echo.
    pause
    exit
)

echo Starting backend server...
echo.
start "InfluMarket Backend" cmd /k "npm start"

echo.
echo ============================================
echo Backend server is starting...
echo Check the new window for status
echo ============================================
echo.
pause
