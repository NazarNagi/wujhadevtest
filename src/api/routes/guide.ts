import { Router } from 'express';
import { asyncHandler, authenticate, requireRole } from '../middleware';
import * as guideController from '../controllers/guideController';

const router = Router();

// All guide routes require authentication and guide role
router.use(authenticate);
router.use(requireRole('guide'));

// Profile routes
router.get('/profile', asyncHandler(guideController.getProfile));
router.put('/profile', asyncHandler(guideController.updateProfile));

// Trip routes
router.get('/trips', asyncHandler(guideController.getTrips));

// Booking routes
router.get('/bookings', asyncHandler(guideController.getBookings));
router.put('/bookings/:id/confirm', asyncHandler(guideController.confirmBooking));
router.put('/bookings/:id/reject', asyncHandler(guideController.rejectBooking));
router.put('/bookings/:id/complete', asyncHandler(guideController.completeBooking));

// Earnings routes
router.get('/earnings', asyncHandler(guideController.getEarnings));
router.get('/earnings/summary', asyncHandler(guideController.getEarningsSummary));

// Withdrawal routes
router.post('/withdrawals', asyncHandler(guideController.createWithdrawal));
router.get('/withdrawals', asyncHandler(guideController.getWithdrawals));

// Availability routes
router.get('/availability', asyncHandler(guideController.getAvailability));
router.put('/availability', asyncHandler(guideController.updateAvailability));

// Review routes
router.get('/reviews', asyncHandler(guideController.getReviews));

// Dashboard routes
router.get('/dashboard', asyncHandler(guideController.getDashboard));

// Notification routes
router.get('/notifications', asyncHandler(guideController.getNotifications));
router.put('/notifications/:id/read', asyncHandler(guideController.markNotificationRead));

export default router;
