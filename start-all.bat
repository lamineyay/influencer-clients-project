@echo off
echo ============================================
echo    InfluMarket - Starting Full Application
echo ============================================
echo.

echo [1/2] Starting Backend Server...
cd backend
start "InfluMarket Backend" cmd /k "npm start"
cd ..

echo.
echo [2/2] Starting Frontend Server...
timeout /t 3 >nul
start "InfluMarket Frontend" cmd /k "npm run dev"

echo.
echo ============================================
echo Servers are starting...
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Waiting for servers to start...
echo ============================================

timeout /t 10 >nul

echo.
echo Opening application in browser...
start http://localhost:3000

echo.
echo ============================================
echo Application is ready!
echo ============================================
pause
