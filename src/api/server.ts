import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { API_CONFIG } from './config';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { testConnection } from '../db';

// Import routes
import authRoutes from './routes/auth';
import tripRoutes from './routes/trips';
import bookingRoutes from './routes/bookings';
import reviewRoutes from './routes/reviews';
import guideRoutes from './routes/guide';
import touristRoutes from './routes/tourist';
import adminRoutes from './routes/admin';
import guidesRoutes from './routes/guides';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: API_CONFIG.CORS_ORIGIN }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json());

// Health check
app.get('/api/health', async (req, res) => {
  const dbConnected = await testConnection().catch(() => false);
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: dbConnected ? 'connected' : 'disconnected'
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/guide', guideRoutes);
app.use('/api/tourist', touristRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/guides', guidesRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server (only if not in test mode)
if (process.env.NODE_ENV !== 'test') {
  // Test database connection first
  testConnection()
    .then((connected) => {
      if (connected) {
        console.log('✅ Database connected successfully');
      } else {
        console.warn('⚠️ Database connection failed - running without database');
      }
      
      app.listen(API_CONFIG.PORT, () => {
        console.log(`🚀 Wujha API running on http://localhost:${API_CONFIG.PORT}`);
      });
    })
    .catch((err) => {
      console.error('❌ Database error:', err.message);
      // Still start the server
      app.listen(API_CONFIG.PORT, () => {
        console.log(`🚀 Wujha API running on http://localhost:${API_CONFIG.PORT} (without database)`);
      });
    });
}

export default app;
