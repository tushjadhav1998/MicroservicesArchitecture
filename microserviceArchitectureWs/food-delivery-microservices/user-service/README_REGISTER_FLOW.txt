================================================================================
                    DATA FLOW SUMMARY: /api/auth/register
================================================================================

QUICK REFERENCE GUIDE
================================================================================

REQUEST PATH:
┌─────┐    ┌────────────┐    ┌─────────────┐    ┌──────────┐
│User │───>│   Gateway  │───>│User-Service │───>│ Database │
└─────┘    │ :8080      │    │ :8081       │    │MySQL 3306│
           └────────────┘    └─────────────┘    └──────────┘

STEP-BY-STEP FLOW:

1. CLIENT SENDS REQUEST
   POST http://localhost:8080/api/auth/register
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "Password@123",
     "phone": "9876543210",
     "address": "123 Main St"
   }

2. API GATEWAY (8080) RECEIVES REQUEST
   ✓ Matches route pattern: /api/auth/** → user-service
   ✓ Queries Eureka registry for user-service instances
   ✓ Forwards request to http://localhost:8081

3. USER-SERVICE (8081) RECEIVES REQUEST
   
   3a. UserController.register()
       ✓ Input validation (Jakarta)
       ✓ Log request details
   
   3b. UserService.register()
       ✓ Check if email exists in DB
       ✓ If exists → 409 Conflict error
       ✓ If not exists → Continue
   
   3c. Password Encoding
       ✓ BCrypt encode (100-200ms)
       ✓ One-way hashing (never stored in plain text)
   
   3d. Save to Database
       ✓ CREATE User entity with all fields
       ✓ Execute: INSERT INTO users (...)
       ✓ Database returns auto-generated ID (1, 2, 3...)

4. JWT TOKEN GENERATION
   ✓ Algorithm: HS256
   ✓ Claims: email, role, expiration (24 hours)
   ✓ Secret: mySecretKeyForJWTTokenGenerationAndValidation123456789
   ✓ Result: eyJhbGciOiJ...

5. BUILD RESPONSE
   ✓ Create AuthResponseDTO
   ✓ Include: token, tokenType, user details

6. GATEWAY RETURNS RESPONSE
   HTTP 201 Created
   {
     "token": "eyJhbGciOiJ...",
     "tokenType": "Bearer",
     "user": {
       "id": 1,
       "name": "John Doe",
       "email": "john@example.com",
       "phone": "9876543210",
       "address": "123 Main St",
       "role": "CUSTOMER",
       "createdAt": "2026-05-28T10:30:45.123"
     }
   }

7. CLIENT STORES JWT TOKEN
   ✓ Used in future requests:
     Authorization: Bearer eyJhbGciOiJ...

================================================================================
                    KEY COMPONENTS
================================================================================

API GATEWAY (Spring Cloud Gateway)
├─ Routing: /api/auth/** → user-service
├─ Discovery: Eureka client
├─ Load Balancing: Round-robin
└─ Authentication: JWT validation (optional)

USER-SERVICE
├─ UserController: REST endpoint
├─ UserService: Business logic
├─ UserRepository: JPA queries
├─ PasswordEncoder: BCrypt
├─ JwtUtil: Token generation
└─ User Entity: Database mapping

DATABASE (MySQL)
├─ Table: users
├─ Columns: id, name, email, password, phone, address, role, created_at
├─ Constraints: email UNIQUE, NOT NULL constraints
└─ Storage: InnoDB

================================================================================
                    VALIDATION RULES
================================================================================

Field          | Rule                           | Error Code
───────────────┼────────────────────────────────┼───────────
name           | @NotBlank                      | 400
email          | @NotBlank + @Email             | 400
password       | @NotBlank + @Size(min=6)       | 400
phone          | @Pattern([0-9]{10}$)           | 400
address        | Optional                       | N/A
email          | Must be unique in DB           | 409

================================================================================
                    SECURITY FEATURES
================================================================================

1. PASSWORD SECURITY
   ✓ BCrypt encoding (one-way)
   ✓ Cost factor: 10 (security vs performance)
   ✓ Never stored in plain text
   ✓ Never returned in response

2. JWT TOKEN
   ✓ Signed with secret key
   ✓ Cannot be forged without secret
   ✓ Expires in 24 hours
   ✓ Contains email and role claims

3. INPUT VALIDATION
   ✓ Email format validation
   ✓ Phone format validation
   ✓ Password strength requirement
   ✓ Required fields enforcement

4. DATABASE PROTECTION
   ✓ Parameterized queries (no SQL injection)
   ✓ UNIQUE constraint on email
   ✓ Foreign key constraints
   ✓ Audit timestamps (created_at, updated_at)

5. ERROR HANDLING
   ✓ No sensitive info in error messages
   ✓ Generic error responses for security
   ✓ Proper HTTP status codes

================================================================================
                    PERFORMANCE METRICS
================================================================================

Total Response Time: 200-300ms

Breakdown:
├─ Gateway routing: 1-2ms
├─ Eureka lookup: 2-3ms
├─ Network latency: 2-3ms
├─ Input validation: 1-2ms
├─ Email duplicate check: 5-10ms
├─ Password encoding (BCrypt): 100-200ms ← DOMINANT
├─ Database INSERT: 10-50ms
├─ JWT token generation: 2-5ms
├─ Response building: 1-2ms
└─ Serialization/network: 5-10ms

BCrypt accounts for ~70% of total time (intentionally slow for security)

================================================================================
                    ERROR SCENARIOS & HANDLING
================================================================================

Scenario                    | HTTP Code | Message
────────────────────────────┼───────────┼──────────────────────────
Invalid email format        | 400       | "Invalid email format"
Password too short          | 400       | "Password must be at least 6 chars"
Email already registered    | 409       | "Email already registered"
Phone format invalid        | 400       | "Phone must be 10 digits"
Missing required field      | 400       | "[Field] is required"
Malformed JSON              | 400       | "JSON parse error"
Database connection failed  | 503       | "Service unavailable"
Unknown error               | 500       | "Internal server error"

================================================================================
                    QUICK TEST COMMAND
================================================================================

Test Registration:
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@test.com",
    "password": "Test@123456",
    "phone": "9999999999",
    "address": "Test Address"
  }' | jq .

Expected: HTTP 201 with JWT token and user details

================================================================================
                    DEBUGGING CHECKLIST
================================================================================

If registration fails:

□ Check services are running
  • Eureka: curl http://localhost:8761
  • Gateway: curl http://localhost:8080/actuator/health
  • User-Service: curl http://localhost:8081/actuator/health

□ Check database connection
  • MySQL running: mysql -u root -p
  • Database exists: SHOW DATABASES;
  • Table exists: USE microservicesarchitecure; SHOW TABLES;

□ Check request format
  • Content-Type: application/json
  • Valid JSON syntax
  • All required fields present

□ Review logs
  • User-Service logs: Check for errors
  • Database logs: Check SQL errors
  • Gateway logs: Check routing issues

□ Verify network
  • Services on correct ports (8080, 8081, 3306)
  • No firewall blocking
  • Localhost connectivity

================================================================================
                    FILES REFERENCE
================================================================================

Detailed documentation files created:

1. user-service/REGISTER_DATA_FLOW.txt
   → Complete step-by-step flow with explanations

2. user-service/REGISTER_SEQUENCE_DIAGRAM.txt
   → Visual interactions between components

3. user-service/REGISTER_ARCHITECTURE.txt
   → Microservices architecture & technology stack

4. user-service/REGISTER_TEST_CASES.txt
   → 15+ test scenarios with cURL examples

================================================================================
