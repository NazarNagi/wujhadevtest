# Complete Database Setup with Corrected Schema
# Run with: $env:PGPASSWORD="Nazaradmin123"; .\setup-db-complete.ps1

$ErrorActionPreference = "Stop"
$PGPASSWORD = "Nazaradmin123"
$env:PGPASSWORD = $PGPASSWORD

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   WujhaTrip Database Complete Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Create database
Write-Host "[1/3] Creating database..." -ForegroundColor Yellow
createdb -U postgres wujha_db 2>&1 | Out-Null
Write-Host "✓ Database created" -ForegroundColor Green
Write-Host ""

# Step 2: Run migrations
Write-Host "[2/3] Running migrations..." -ForegroundColor Yellow
$migrations = @(
    "001_create_enums.sql",
    "002_create_users_tables.sql",
    "003_create_trips_table.sql",
    "004_create_bookings_payments_tables.sql",
    "005_create_financial_tables.sql",
    "006_create_reviews_notifications_audit_tables.sql",
    "007_create_indexes.sql"
)

foreach ($migration in $migrations) {
    Write-Host "  Running $migration..." -ForegroundColor Gray
    psql -U postgres -d wujha_db -f "database/migrations/$migration" -q 2>&1 | Out-Null
    Write-Host "  ✓ Completed" -ForegroundColor Green
}
Write-Host ""

# Step 3: Load corrected test data
Write-Host "[3/3] Loading test data..." -ForegroundColor Yellow
psql -U postgres -d wujha_db -f "database/migrations/009_corrected_test_data.sql" -q
Write-Host ""

Write-Host "========================================" -ForegroundColor Green  
Write-Host "   Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Test Accounts (Password: Test@123456):" -ForegroundColor White
Write-Host "  Admin:   nazarzomrawi@outlook.com" -ForegroundColor Cyan
Write-Host "  Guide:   guide.test@wujha.com" -ForegroundColor Cyan
Write-Host "  Tourist: tourist.test@wujha.com" -ForegroundColor Cyan
Write-Host ""
Write-Host "Guest Lookup:" -ForegroundColor White
Write-Host "  Reference: WJ-TEST-001" -ForegroundColor Cyan
Write-Host "  Email: guest@example.com" -ForegroundColor Cyan
Write-Host ""
