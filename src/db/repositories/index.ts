/**
 * Database Repositories - Export all repositories
 * 
 * NOTE: Using mock repositories for development and testing.
 * These use in-memory data stores and don't require a PostgreSQL connection.
 * For production, swap these back to the PostgreSQL implementations.
 */

// Mock repositories for development/testing (no database required)
export { default as touristRepository } from './mockTouristRepository';
export { default as guideRepository } from './mockGuideRepository';
export { default as adminRepository } from './mockAdminRepository';
export { default as tripRepository } from './mockTripRepository';
export { default as bookingRepository } from './mockBookingRepository';

// Original PostgreSQL repositories (require database connection)
// export { default as touristRepository } from './touristRepository';
// export { default as guideRepository } from './guideRepository';
// export { default as adminRepository } from './adminRepository';
// export { default as tripRepository } from './tripRepository';
// export { default as bookingRepository } from './bookingRepository';


