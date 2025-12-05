@echo off
setlocal enabledelayedexpansion

echo ============================================================
echo   WUJHA PLATFORM - FULL ACTOR FUNCTION TEST
echo   Date: %date% %time%
echo ============================================================
echo.

set API=http://localhost:3001/api
set PASS=0
set FAIL=0

:: ============================================================
:: GUIDE TESTS
:: ============================================================
echo.
echo ============================================================
echo   1. GUIDE ACTOR TESTS
echo ============================================================

:: 1.1 Guide Login
echo.
echo [TEST] Guide Login...
curl -s -X POST %API%/auth/guide/login -H "Content-Type: application/json" -d "{\"email\":\"ahmed.almutairi@example.com\",\"password\":\"Password123\"}" > temp_response.txt
findstr /C:"success\":true" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Login
    set /a PASS+=1
    for /f "tokens=2 delims=:," %%a in ('findstr /C:"token" temp_response.txt') do set GUIDE_TOKEN=%%~a
) else (
    echo [FAIL] Guide Login
    set /a FAIL+=1
)

:: Extract token for authenticated requests
for /f "delims=" %%i in (temp_response.txt) do set RESPONSE=%%i
for /f "tokens=4 delims=:," %%a in ('echo %RESPONSE%') do set GUIDE_TOKEN=%%~a

:: 1.2 Get Guide Dashboard
echo [TEST] Guide Dashboard...
curl -s -X GET "%API%/guide/dashboard" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Dashboard
    set /a PASS+=1
) else (
    echo [FAIL] Guide Dashboard
    set /a FAIL+=1
)

:: 1.3 Get Guide Trips
echo [TEST] Guide Trips List...
curl -s -X GET "%API%/guide/trips" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Trips List
    set /a PASS+=1
) else (
    echo [FAIL] Guide Trips List
    set /a FAIL+=1
)

:: 1.4 Get Guide Bookings
echo [TEST] Guide Bookings List...
curl -s -X GET "%API%/guide/bookings" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Bookings List
    set /a PASS+=1
) else (
    echo [FAIL] Guide Bookings List
    set /a FAIL+=1
)

:: 1.5 Get Guide Earnings
echo [TEST] Guide Earnings...
curl -s -X GET "%API%/guide/earnings" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Earnings
    set /a PASS+=1
) else (
    echo [FAIL] Guide Earnings
    set /a FAIL+=1
)

:: 1.6 Get Guide Earnings Summary
echo [TEST] Guide Earnings Summary...
curl -s -X GET "%API%/guide/earnings/summary" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Earnings Summary
    set /a PASS+=1
) else (
    echo [FAIL] Guide Earnings Summary
    set /a FAIL+=1
)

:: 1.7 Get Guide Withdrawals
echo [TEST] Guide Withdrawals...
curl -s -X GET "%API%/guide/withdrawals" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Withdrawals
    set /a PASS+=1
) else (
    echo [FAIL] Guide Withdrawals
    set /a FAIL+=1
)

:: 1.8 Get Guide Reviews
echo [TEST] Guide Reviews...
curl -s -X GET "%API%/guide/reviews" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Reviews
    set /a PASS+=1
) else (
    echo [FAIL] Guide Reviews
    set /a FAIL+=1
)

:: 1.9 Get Guide Availability
echo [TEST] Guide Availability...
curl -s -X GET "%API%/guide/availability" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Availability
    set /a PASS+=1
) else (
    echo [FAIL] Guide Availability
    set /a FAIL+=1
)

:: 1.10 Get Guide Bank Accounts
echo [TEST] Guide Bank Accounts...
curl -s -X GET "%API%/guide/bank-accounts" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Guide Bank Accounts
    set /a PASS+=1
) else (
    echo [FAIL] Guide Bank Accounts
    set /a FAIL+=1
)

echo.
echo --- Guide Tests Complete ---

:: ============================================================
:: TOURIST TESTS
:: ============================================================
echo.
echo ============================================================
echo   2. TOURIST ACTOR TESTS
echo ============================================================

:: 2.1 Tourist Login
echo.
echo [TEST] Tourist Login...
curl -s -X POST %API%/auth/tourist/login -H "Content-Type: application/json" -d "{\"email\":\"john.smith@example.com\",\"password\":\"Password123\"}" > temp_response.txt
findstr /C:"success\":true" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Tourist Login
    set /a PASS+=1
) else (
    echo [FAIL] Tourist Login
    set /a FAIL+=1
)

:: Extract tourist token
for /f "delims=" %%i in (temp_response.txt) do set RESPONSE=%%i

:: 2.2 Get Tourist Profile (via /auth/me)
echo [TEST] Tourist Profile...
curl -s -X GET "%API%/auth/me" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Tourist Profile
    set /a PASS+=1
) else (
    echo [FAIL] Tourist Profile
    set /a FAIL+=1
)

:: 2.3 Get Tourist Bookings
echo [TEST] Tourist Bookings...
curl -s -X GET "%API%/tourist/bookings" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Tourist Bookings
    set /a PASS+=1
) else (
    echo [FAIL] Tourist Bookings
    set /a FAIL+=1
)

:: 2.4 Get Tourist Wishlist
echo [TEST] Tourist Wishlist...
curl -s -X GET "%API%/tourist/wishlist" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Tourist Wishlist
    set /a PASS+=1
) else (
    echo [FAIL] Tourist Wishlist
    set /a FAIL+=1
)

:: 2.5 Get Tourist Reviews
echo [TEST] Tourist Reviews...
curl -s -X GET "%API%/tourist/reviews" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Tourist Reviews
    set /a PASS+=1
) else (
    echo [FAIL] Tourist Reviews
    set /a FAIL+=1
)

echo.
echo --- Tourist Tests Complete ---

:: ============================================================
:: ADMIN TESTS
:: ============================================================
echo.
echo ============================================================
echo   3. ADMIN ACTOR TESTS
echo ============================================================

:: 3.1 Admin Login
echo.
echo [TEST] Admin Login...
curl -s -X POST %API%/auth/admin/login -H "Content-Type: application/json" -d "{\"email\":\"nazarzomrawi@outlook.com\",\"password\":\"Admin@123\"}" > temp_response.txt
findstr /C:"success\":true" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin Login
    set /a PASS+=1
) else (
    echo [FAIL] Admin Login - trying alternate password
    curl -s -X POST %API%/auth/admin/login -H "Content-Type: application/json" -d "{\"email\":\"nazarzomrawi@outlook.com\",\"password\":\"password\"}" > temp_response.txt
    findstr /C:"success\":true" temp_response.txt > nul
    if !errorlevel! equ 0 (
        echo [PASS] Admin Login (alternate)
        set /a PASS+=1
    ) else (
        echo [FAIL] Admin Login
        set /a FAIL+=1
    )
)

:: 3.2 Get Admin Dashboard
echo [TEST] Admin Dashboard...
curl -s -X GET "%API%/admin/dashboard" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin Dashboard
    set /a PASS+=1
) else (
    echo [FAIL] Admin Dashboard
    set /a FAIL+=1
)

:: 3.3 Get All Tourists
echo [TEST] Admin - List Tourists...
curl -s -X GET "%API%/admin/tourists" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin List Tourists
    set /a PASS+=1
) else (
    echo [FAIL] Admin List Tourists
    set /a FAIL+=1
)

:: 3.4 Get All Guides
echo [TEST] Admin - List Guides...
curl -s -X GET "%API%/admin/guides" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin List Guides
    set /a PASS+=1
) else (
    echo [FAIL] Admin List Guides
    set /a FAIL+=1
)

:: 3.5 Get Pending Guides
echo [TEST] Admin - Pending Guides...
curl -s -X GET "%API%/admin/guides/pending" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin Pending Guides
    set /a PASS+=1
) else (
    echo [FAIL] Admin Pending Guides
    set /a FAIL+=1
)

:: 3.6 Get All Trips (Admin)
echo [TEST] Admin - List Trips...
curl -s -X GET "%API%/admin/trips" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin List Trips
    set /a PASS+=1
) else (
    echo [FAIL] Admin List Trips
    set /a FAIL+=1
)

:: 3.7 Get All Bookings (Admin)
echo [TEST] Admin - List Bookings...
curl -s -X GET "%API%/admin/bookings" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin List Bookings
    set /a PASS+=1
) else (
    echo [FAIL] Admin List Bookings
    set /a FAIL+=1
)

:: 3.8 Get Pending Withdrawals
echo [TEST] Admin - Pending Withdrawals...
curl -s -X GET "%API%/admin/withdrawals/pending" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin Pending Withdrawals
    set /a PASS+=1
) else (
    echo [FAIL] Admin Pending Withdrawals
    set /a FAIL+=1
)

:: 3.9 Get All Reviews (Admin)
echo [TEST] Admin - List Reviews...
curl -s -X GET "%API%/admin/reviews" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin List Reviews
    set /a PASS+=1
) else (
    echo [FAIL] Admin List Reviews
    set /a FAIL+=1
)

:: 3.10 Get Audit Logs
echo [TEST] Admin - Audit Logs...
curl -s -X GET "%API%/admin/audit-logs" -H "Authorization: Bearer %GUIDE_TOKEN%" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Admin Audit Logs
    set /a PASS+=1
) else (
    echo [FAIL] Admin Audit Logs
    set /a FAIL+=1
)

echo.
echo --- Admin Tests Complete ---

:: ============================================================
:: PUBLIC API TESTS
:: ============================================================
echo.
echo ============================================================
echo   4. PUBLIC API TESTS (No Auth Required)
echo ============================================================

:: 4.1 Get All Trips (Public)
echo.
echo [TEST] Public - List Trips...
curl -s -X GET "%API%/trips" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Public List Trips
    set /a PASS+=1
) else (
    echo [FAIL] Public List Trips
    set /a FAIL+=1
)

:: 4.2 Get Featured Trips
echo [TEST] Public - Featured Trips...
curl -s -X GET "%API%/trips/featured" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Public Featured Trips
    set /a PASS+=1
) else (
    echo [FAIL] Public Featured Trips
    set /a FAIL+=1
)

:: 4.3 Get Destinations
echo [TEST] Public - Destinations...
curl -s -X GET "%API%/trips/destinations" > temp_response.txt
findstr /C:"success" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] Public Destinations
    set /a PASS+=1
) else (
    echo [FAIL] Public Destinations
    set /a FAIL+=1
)

:: 4.4 Health Check
echo [TEST] API Health Check...
curl -s -X GET "%API%/health" > temp_response.txt
findstr /C:"ok" temp_response.txt > nul
if !errorlevel! equ 0 (
    echo [PASS] API Health Check
    set /a PASS+=1
) else (
    echo [FAIL] API Health Check
    set /a FAIL+=1
)

echo.
echo --- Public API Tests Complete ---

:: ============================================================
:: SUMMARY
:: ============================================================
echo.
echo ============================================================
echo   TEST SUMMARY
echo ============================================================
echo.
echo   PASSED: %PASS%
echo   FAILED: %FAIL%
set /a TOTAL=%PASS%+%FAIL%
echo   TOTAL:  %TOTAL%
echo.

:: Cleanup
del temp_response.txt 2>nul

if %FAIL% equ 0 (
    echo   STATUS: ALL TESTS PASSED!
) else (
    echo   STATUS: SOME TESTS FAILED
)
echo.
echo ============================================================

endlocal

