#!/bin/bash
# ============================================================================
# WUJHA TOURISM PLATFORM - Database Migration Runner
# ============================================================================
# Usage: ./run_migrations.sh [--reset] [--seed]
#   --reset : Drop all tables first (WARNING: DESTROYS DATA)
#   --seed  : Include seed data for development
# ============================================================================

# Configuration
DB_NAME="${DB_NAME:-wujha_db}"
DB_USER="${DB_USER:-postgres}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Parse arguments
RESET=false
SEED=false

for arg in "$@"; do
    case $arg in
        --reset)
            RESET=true
            ;;
        --seed)
            SEED=true
            ;;
        *)
            echo -e "${RED}Unknown argument: $arg${NC}"
            echo "Usage: ./run_migrations.sh [--reset] [--seed]"
            exit 1
            ;;
    esac
done

# Script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
MIGRATIONS_DIR="$SCRIPT_DIR/migrations"

echo "=============================================="
echo "  Wujha Tourism Platform - Database Setup"
echo "=============================================="
echo ""
echo "Database: $DB_NAME"
echo "Host: $DB_HOST:$DB_PORT"
echo "User: $DB_USER"
echo ""

# Function to run SQL file
run_sql() {
    local file=$1
    local name=$(basename "$file")
    
    echo -n "Running $name... "
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$file" > /dev/null 2>&1; then
        echo -e "${GREEN}OK${NC}"
        return 0
    else
        echo -e "${RED}FAILED${NC}"
        return 1
    fi
}

# Create database if it doesn't exist
echo -n "Checking database... "
if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo -e "${GREEN}exists${NC}"
else
    echo -e "${YELLOW}creating${NC}"
    createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
fi

# Reset if requested
if [ "$RESET" = true ]; then
    echo ""
    echo -e "${YELLOW}WARNING: Resetting database (all data will be lost)${NC}"
    read -p "Are you sure? (y/N) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        run_sql "$MIGRATIONS_DIR/000_rollback_all.sql"
    else
        echo "Reset cancelled."
        exit 0
    fi
fi

echo ""
echo "Running migrations..."
echo ""

# Run migrations in order
MIGRATION_FILES=(
    "001_create_enums.sql"
    "002_create_users_tables.sql"
    "003_create_trips_table.sql"
    "004_create_bookings_payments_tables.sql"
    "005_create_financial_tables.sql"
    "006_create_reviews_notifications_audit_tables.sql"
    "007_create_indexes.sql"
)

# Add seed data if requested
if [ "$SEED" = true ]; then
    MIGRATION_FILES+=("008_seed_data.sql")
fi

FAILED=0
for file in "${MIGRATION_FILES[@]}"; do
    if ! run_sql "$MIGRATIONS_DIR/$file"; then
        FAILED=1
        break
    fi
done

echo ""
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}=============================================="
    echo "  All migrations completed successfully!"
    echo "==============================================${NC}"
else
    echo -e "${RED}=============================================="
    echo "  Migration failed! Check errors above."
    echo "==============================================${NC}"
    exit 1
fi

