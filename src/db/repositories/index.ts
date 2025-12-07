/**
 * Database Repositories - Export all repositories
 * 
 * Repository selection based on environment:
 * - Production: PostgreSQL repositories (require database connection)
 * - Development/Test: Mock repositories (in-memory, no database required)
 */

const useProductionDB = process.env.NODE_ENV === 'production' || process.env.USE_POSTGRES === 'true';

// Conditional exports based on environment
let touristRepository: any;
let guideRepository: any;
let adminRepository: any;
let tripRepository: any;
let bookingRepository: any;

if (useProductionDB) {
    // PostgreSQL repositories for production
    touristRepository = require('./touristRepository').default;
    guideRepository = require('./guideRepository').default;
    adminRepository = require('./adminRepository').default;
    tripRepository = require('./tripRepository').default;
    bookingRepository = require('./bookingRepository').default;
    console.log('[DB] Using PostgreSQL repositories');
} else {
    // Mock repositories for development/testing
    touristRepository = require('./mockTouristRepository').default;
    guideRepository = require('./mockGuideRepository').default;
    adminRepository = require('./mockAdminRepository').default;
    tripRepository = require('./mockTripRepository').default;
    bookingRepository = require('./mockBookingRepository').default;
    console.log('[DB] Using mock repositories (development mode)');
}

export {
    touristRepository,
    guideRepository,
    adminRepository,
    tripRepository,
    bookingRepository,
};
