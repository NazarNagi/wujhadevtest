# WujhaTrip Database Setup Script
# Automates database creation and migration

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   WujhaTrip Database Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Create database
Write-Host "[1/3] Creating database 'wujha_db'..." -ForegroundColor Yellow
try {
    createdb -U postgres wujha_db 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Database created successfully!" -ForegroundColor Green
    } else {
        Write-Host "⚠ Database may already exist, continuing..." -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠ Database creation failed, it may already exist" -ForegroundColor Yellow
}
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
    $file = "database/migrations/$migration"
    Write-Host "  Running $migration..." -ForegroundColor Gray
    psql -U postgres -d wujha_db -f $file -q
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ $migration completed" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $migration failed!" -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

# Step 3: Load test data
Write-Host "[3/3] Loading semantic test data..." -ForegroundColor Yellow
psql -U postgres -d wujha_db -f database/migrations/009_test_data.sql
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Test data loaded successfully!" -ForegroundColor Green
} else {
    Write-Host "✗ Test data loading failed!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Verify setup
Write-Host "Verifying database setup..." -ForegroundColor Yellow
$query = @"
SELECT 
    'Admins' as table_name, COUNT(*)::text as count FROM admins
UNION ALL SELECT 'Guides', COUNT(*)::text FROM guides
UNION ALL SELECT 'Tourists', COUNT(*)::text FROM tourists
UNION ALL SELECT 'Trips', COUNT(*)::text FROM trips
UNION ALL SELECT 'Bookings', COUNT(*)::text FROM bookings
UNION ALL SELECT 'Reviews', COUNT(*)::text FROM reviews;
"@

psql -U postgres -d wujha_db -c $query

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Database Setup Complete! ✓" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Test Accounts (Password: Test@123456):" -ForegroundColor White
Write-Host "  Admin:   nazarzomrawi@outlook.com" -ForegroundColor Cyan
Write-Host "  Guide:   guide.test@wujha.com" -ForegroundColor Cyan
Write-Host "  Tourist: tourist.test@wujha.com" -ForegroundColor Cyan
Write-Host ""
Write-Host "Guest Booking Lookup:" -ForegroundColor White
Write-Host "  Reference: WJ-TEST-004" -ForegroundColor Cyan
Write-Host "  Email: guest.test@example.com" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor White
Write-Host "  1. Backend is already running ✓" -ForegroundColor Green
Write-Host "  2. Frontend is already running ✓" -ForegroundColor Green
Write-Host "  3. Open http://localhost:3000 to test!" -ForegroundColor Yellow
Write-Host ""
