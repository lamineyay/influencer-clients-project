@echo off
echo ============================================
echo    InfluMarket - Starting Frontend Server
echo ============================================
echo.

echo Checking if frontend is already running...
netstat -ano | findstr :3000 >nul
if %errorlevel% equ 0 (
    echo Frontend is already running on port 3000!
    echo Opening browser...
    start http://localhost:3000
    pause
    exit
)

echo Starting frontend server...
echo.
start "InfluMarket Frontend" cmd /k "npm run dev"

timeout /t 5 >nul

echo.
echo ============================================
echo Frontend server is starting...
echo Opening browser...
echo ============================================
echo.

timeout /t 5 >nul
start http://localhost:3000

pause
