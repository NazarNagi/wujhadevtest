@echo off
REM ============================================================================
REM WUJHA TOURISM PLATFORM - Database Migration Runner (Windows)
REM ============================================================================
REM Usage: run_migrations.bat [--reset] [--seed]
REM   --reset : Drop all tables first (WARNING: DESTROYS DATA)
REM   --seed  : Include seed data for development
REM ============================================================================

setlocal enabledelayedexpansion

REM Configuration
if "%DB_NAME%"=="" set DB_NAME=wujha_db
if "%DB_USER%"=="" set DB_USER=postgres
if "%DB_HOST%"=="" set DB_HOST=localhost
if "%DB_PORT%"=="" set DB_PORT=5432

REM Parse arguments
set RESET=false
set SEED=false

:parse_args
if "%~1"=="" goto :start
if "%~1"=="--reset" set RESET=true
if "%~1"=="--seed" set SEED=true
shift
goto :parse_args

:start
echo ==============================================
echo   Wujha Tourism Platform - Database Setup
echo ==============================================
echo.
echo Database: %DB_NAME%
echo Host: %DB_HOST%:%DB_PORT%
echo User: %DB_USER%
echo.

REM Get script directory
set SCRIPT_DIR=%~dp0
set MIGRATIONS_DIR=%SCRIPT_DIR%migrations

REM Reset if requested
if "%RESET%"=="true" (
    echo WARNING: Resetting database (all data will be lost)
    set /p CONFIRM="Are you sure? (y/N) "
    if /i "!CONFIRM!"=="y" (
        echo Running 000_rollback_all.sql...
        psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f "%MIGRATIONS_DIR%\000_rollback_all.sql" > nul 2>&1
        if !errorlevel! neq 0 (
            echo [FAILED]
        ) else (
            echo [OK]
        )
    ) else (
        echo Reset cancelled.
        exit /b 0
    )
)

echo.
echo Running migrations...
echo.

REM Run migrations in order
set FAILED=0

for %%f in (
    001_create_enums.sql
    002_create_users_tables.sql
    003_create_trips_table.sql
    004_create_bookings_payments_tables.sql
    005_create_financial_tables.sql
    006_create_reviews_notifications_audit_tables.sql
    007_create_indexes.sql
) do (
    echo Running %%f...
    psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f "%MIGRATIONS_DIR%\%%f" > nul 2>&1
    if !errorlevel! neq 0 (
        echo [FAILED]
        set FAILED=1
        goto :done
    ) else (
        echo [OK]
    )
)

REM Add seed data if requested
if "%SEED%"=="true" (
    echo Running 008_seed_data.sql...
    psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f "%MIGRATIONS_DIR%\008_seed_data.sql" > nul 2>&1
    if !errorlevel! neq 0 (
        echo [FAILED]
        set FAILED=1
    ) else (
        echo [OK]
    )
)

:done
echo.
if %FAILED%==0 (
    echo ==============================================
    echo   All migrations completed successfully!
    echo ==============================================
) else (
    echo ==============================================
    echo   Migration failed! Check errors above.
    echo ==============================================
    exit /b 1
)

