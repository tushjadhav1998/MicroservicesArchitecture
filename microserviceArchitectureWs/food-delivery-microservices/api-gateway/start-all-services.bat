@echo off
echo ============================================================
echo       FOOD DELIVERY MICROSERVICES - STARTUP SCRIPT
echo ============================================================
echo.
echo Starting all services in the correct order...
echo.

:: Set the base path for all services
set BASE_PATH=D:\MicroservicesArchitecture\microserviceArchitectureWs\food-delivery-microservices

:: ============================================================
:: 1. START EUREKA SERVER (Service Discovery - Must start first)
:: ============================================================
echo [1/8] Starting Eureka Server (Port 8761)...
cd /d "%BASE_PATH%\eureka-server"
start "Eureka Server - 8761" cmd /k "mvn spring-boot:run"
echo      Waiting 30 seconds for Eureka to initialize...
timeout /t 30 /nobreak >nul

:: ============================================================
:: 2. START CONFIG SERVER (If you have one)
:: ============================================================
echo [2/8] Starting Config Server (Port 8888)...
cd /d "%BASE_PATH%\config-server"
start "Config Server - 8888" cmd /k "mvn spring-boot:run"
echo      Waiting 15 seconds for Config Server to initialize...
timeout /t 15 /nobreak >nul

:: ============================================================
:: 3. START USER SERVICE
:: ============================================================
echo [3/8] Starting User Service (Port 8081)...
cd /d "%BASE_PATH%\user-service"
start "User Service - 8081" cmd /k "mvn spring-boot:run"
timeout /t 10 /nobreak >nul

:: ============================================================
:: 4. START RESTAURANT SERVICE
:: ============================================================
echo [4/8] Starting Restaurant Service (Port 8082)...
cd /d "%BASE_PATH%\restaurant-service"
start "Restaurant Service - 8082" cmd /k "mvn spring-boot:run"
timeout /t 10 /nobreak >nul

:: ============================================================
:: 5. START ORDER SERVICE
:: ============================================================
echo [5/8] Starting Order Service (Port 8083)...
cd /d "%BASE_PATH%\order-service"
start "Order Service - 8083" cmd /k "mvn spring-boot:run"
timeout /t 10 /nobreak >nul

:: ============================================================
:: 6. START PAYMENT SERVICE
:: ============================================================
echo [6/8] Starting Payment Service (Port 8084)...
cd /d "%BASE_PATH%\payment-service"
start "Payment Service - 8084" cmd /k "mvn spring-boot:run"
timeout /t 10 /nobreak >nul

:: ============================================================
:: 7. START NOTIFICATION SERVICE
:: ============================================================
echo [7/8] Starting Notification Service (Port 8085)...
cd /d "%BASE_PATH%\notification-service"
start "Notification Service - 8085" cmd /k "mvn spring-boot:run"
timeout /t 10 /nobreak >nul

:: ============================================================
:: 8. START API GATEWAY (Must start last)
:: ============================================================
echo [8/8] Starting API Gateway (Port 8080)...
cd /d "%BASE_PATH%\api-gateway"
start "API Gateway - 8080" cmd /k "mvn spring-boot:run"

:: ============================================================
:: COMPLETION MESSAGE
:: ============================================================
echo.
echo ============================================================
echo       ALL SERVICES STARTED!
echo ============================================================
echo.
echo  Services starting up (may take 1-2 minutes to fully initialize):
echo.
echo  SERVICE                 PORT    HEALTH CHECK URL
echo  ----------------------  ------  ---------------------------------
echo  Eureka Server           8761    http://localhost:8761
echo  Config Server           8888    http://localhost:8888/actuator/health
echo  User Service            8081    http://localhost:8081/actuator/health
echo  Restaurant Service      8082    http://localhost:8082/actuator/health
echo  Order Service           8083    http://localhost:8083/actuator/health
echo  Payment Service         8084    http://localhost:8084/actuator/health
echo  Notification Service    8085    http://localhost:8085/actuator/health
echo  API Gateway             8080    http://localhost:8080/actuator/health
echo.
echo ============================================================
echo  IMPORTANT NOTES:
echo  - Eureka Dashboard: http://localhost:8761
echo  - API Gateway (Frontend calls): http://localhost:8080
echo  - Make sure MySQL is running before starting services
echo  - Make sure Kafka is running for Notification Service
echo  - Run check-services.bat to verify all services are UP
echo ============================================================
echo.
echo Press any key to open Eureka Dashboard in browser...
pause >nul
start http://localhost:8761
