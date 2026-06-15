@echo off
echo ============================================================
echo       FOOD DELIVERY MICROSERVICES - STOP ALL SERVICES
echo ============================================================
echo.
echo WARNING: This will stop ALL Java processes running Spring Boot!
echo.
set /p confirm="Are you sure you want to stop all services? (Y/N): "
if /i "%confirm%" NEQ "Y" (
    echo Cancelled.
    pause
    exit /b
)

echo.
echo Stopping all services...
echo.

:: Kill all Java processes (Spring Boot services)
taskkill /F /IM java.exe /T 2>nul

if %errorlevel% == 0 (
    echo.
    echo ============================================================
    echo       ALL SERVICES STOPPED SUCCESSFULLY!
    echo ============================================================
) else (
    echo.
    echo ============================================================
    echo       NO RUNNING SERVICES FOUND OR ALREADY STOPPED
    echo ============================================================
)

echo.
pause
