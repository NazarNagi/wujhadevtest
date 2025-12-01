/**
 * Wujha Trip - Tourism App for KSA
 * Phase 1, 2 & 3: Core Domain Models, Tourist Functions, and Guide Functions
 */

// Export all models
export * from './models';

// Export all types
export * from './types';

// Export tourist services
export * as TouristServices from './services/tourist';

// Export guide services
export * as GuideServices from './services/guide';

// Export shared services
export * as SharedServices from './services/shared';

// Export utilities
export * from './utils';

// Export configuration
export * from './config/constants';

// Export mock data functions for testing
export * as MockData from './repositories/mockData';

/**
 * Application version
 */
export const VERSION = '1.0.0';

/**
 * Application name
 */
export const APP_NAME = 'Wujha Trip';
