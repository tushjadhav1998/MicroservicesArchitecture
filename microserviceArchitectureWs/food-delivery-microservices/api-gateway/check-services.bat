@echo off
echo ============================================================
echo       FOOD DELIVERY MICROSERVICES - HEALTH CHECK
echo ============================================================
echo.

setlocal enabledelayedexpansion

set UP_COUNT=0
set DOWN_COUNT=0

echo Checking services status...
echo.
echo  SERVICE NAME            PORT    STATUS
echo  ----------------------  ------  --------

:: Check eureka-server
curl -s -o nul -w "" http://localhost:8761/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  eureka-server           8761    [UP]
    set /a UP_COUNT+=1
) else (
    echo  eureka-server           8761    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check config-server
curl -s -o nul -w "" http://localhost:8888/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  config-server           8888    [UP]
    set /a UP_COUNT+=1
) else (
    echo  config-server           8888    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check api-gateway
curl -s -o nul -w "" http://localhost:8080/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  api-gateway             8080    [UP]
    set /a UP_COUNT+=1
) else (
    echo  api-gateway             8080    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check user-service
curl -s -o nul -w "" http://localhost:8081/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  user-service            8081    [UP]
    set /a UP_COUNT+=1
) else (
    echo  user-service            8081    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check restaurant-service
curl -s -o nul -w "" http://localhost:8082/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  restaurant-service      8082    [UP]
    set /a UP_COUNT+=1
) else (
    echo  restaurant-service      8082    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check order-service
curl -s -o nul -w "" http://localhost:8083/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  order-service           8083    [UP]
    set /a UP_COUNT+=1
) else (
    echo  order-service           8083    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check payment-service
curl -s -o nul -w "" http://localhost:8084/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  payment-service         8084    [UP]
    set /a UP_COUNT+=1
) else (
    echo  payment-service         8084    [DOWN]
    set /a DOWN_COUNT+=1
)

:: Check notification-service
curl -s -o nul -w "" http://localhost:8085/actuator/health >nul 2>&1
if %errorlevel% == 0 (
    echo  notification-service    8085    [UP]
    set /a UP_COUNT+=1
) else (
    echo  notification-service    8085    [DOWN]
    set /a DOWN_COUNT+=1
)

echo.
echo ============================================================
echo  SUMMARY: %UP_COUNT% services UP, %DOWN_COUNT% services DOWN
echo ============================================================
echo.
echo  QUICK HEALTH ENDPOINTS:
echo  --------------------------------------------------------
echo  Eureka Dashboard:     http://localhost:8761
echo  API Gateway Health:   http://localhost:8080/actuator/health
echo  User Service:         http://localhost:8081/actuator/health
echo  Restaurant Service:   http://localhost:8082/actuator/health
echo  Order Service:        http://localhost:8083/actuator/health
echo  Payment Service:      http://localhost:8084/actuator/health
echo  Notification Service: http://localhost:8085/actuator/health
echo ============================================================
pause
