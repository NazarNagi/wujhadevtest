export const API_CONFIG = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'wujha-dev-secret-key-change-in-production',
  JWT_EXPIRES_IN: '24h',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
};
