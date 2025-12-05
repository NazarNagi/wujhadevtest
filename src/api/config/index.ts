export const API_CONFIG = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET: process.env.JWT_SECRET || 'wujha-dev-secret-key-change-in-production',
  JWT_EXPIRES_IN: '24h',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
};

export const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'wujha_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'Nazaradmin123',
};
