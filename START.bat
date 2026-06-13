@echo off
title EduAnalytics
color 0A

echo.
echo  =============================================
echo   EduAnalytics - Starting...
echo  =============================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js topilmadi!
    echo.
    echo  https://nodejs.org saytiga kiring
    echo  LTS versiyasini yuklab o'rnating
    echo  keyin qaytadan ishga tushiring.
    echo.
    pause
    exit
)

for /f "tokens=*" %%i in ('node --version') do set NODEVER=%%i
echo  [OK] Node.js %NODEVER% topildi
echo.

:: Backend packages
if not exist "%~dp0backend\node_modules" (
    echo  Backend paketlari yuklanmoqda, kuting...
    cd /d "%~dp0backend"
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo  [XATO] Backend paketlari yuklanmadi!
        pause
        exit
    )
)

:: Frontend packages
if not exist "%~dp0frontend\node_modules" (
    echo  Frontend paketlari yuklanmoqda, ~2 daqiqa kuting...
    cd /d "%~dp0frontend"
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo  [XATO] Frontend paketlari yuklanmadi!
        pause
        exit
    )
)

echo  [OK] Barcha paketlar tayyor
echo.

echo  Backend ishga tushmoqda...
start "EduAnalytics Backend" cmd /k "cd /d "%~dp0backend" && node src/app.js"

echo  5 soniya kutilmoqda...
timeout /t 5 /nobreak >nul

echo  Frontend ishga tushmoqda...
start "EduAnalytics Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo  Brauzer ochilmoqda...
timeout /t 8 /nobreak >nul
start http://localhost:3000

echo.
echo  =============================================
echo   Tizim ishga tushdi!
echo   Brauzerda: http://localhost:3000
echo.
echo   Login: admin@edu.uz
echo   Parol: admin123
echo  =============================================
echo.
echo  Bu oynani yopishingiz mumkin.
pause
