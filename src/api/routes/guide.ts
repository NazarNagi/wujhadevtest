import { Router } from 'express';
import { asyncHandler, authenticate, requireRole } from '../middleware';
// import { upload } from '../middleware/upload'; // Temporarily disabled
import * as guideController from '../controllers/guideController';

const router = Router();

// All guide routes require authentication and guide role
router.use(authenticate);
router.use(requireRole('guide'));

// Profile routes
router.get('/profile', asyncHandler(guideController.getProfile));
router.put('/profile', asyncHandler(guideController.updateProfile));

// Upload routes - Temporarily disabled due to TypeScript errors
// TODO: Fix multer types and re-enable
// router.post('/profile/image', upload.single('image'), asyncHandler(guideController.uploadProfileImage));
// router.post('/profile/cover', upload.single('image'), asyncHandler(guideController.uploadCoverImage));
// router.post('/verification/submit', upload.array('documents', 5), asyncHandler(guideController.submitVerification));


// Trip routes
router.get('/trips', asyncHandler(guideController.getTrips));
router.post('/trips', asyncHandler(guideController.createTrip));
router.put('/trips/:id', asyncHandler(guideController.updateTrip));
router.delete('/trips/:id', asyncHandler(guideController.deleteTrip));
router.post('/trips/:id/publish', asyncHandler(guideController.publishTrip));
router.post('/trips/:id/unpublish', asyncHandler(guideController.unpublishTrip));

// Booking routes
router.get('/bookings', asyncHandler(guideController.getBookings));
router.put('/bookings/:id/confirm', asyncHandler(guideController.confirmBooking));
router.put('/bookings/:id/reject', asyncHandler(guideController.rejectBooking));
router.put('/bookings/:id/complete', asyncHandler(guideController.completeBooking));

// Earnings routes
router.get('/earnings', asyncHandler(guideController.getEarnings));
router.get('/earnings/summary', asyncHandler(guideController.getEarningsSummary));
router.get('/transactions', asyncHandler(guideController.getTransactions));

// Withdrawal routes
router.post('/withdrawals', asyncHandler(guideController.createWithdrawal));
router.get('/withdrawals', asyncHandler(guideController.getWithdrawals));
router.post('/withdrawals/:id/cancel', asyncHandler(guideController.cancelWithdrawal));


// Bank Account routes
router.get('/bank-accounts', asyncHandler(guideController.getBankAccounts));
router.post('/bank-accounts', asyncHandler(guideController.addBankAccount));
router.post('/bank-accounts/:id/default', asyncHandler(guideController.setDefaultBankAccount));
router.delete('/bank-accounts/:id', asyncHandler(guideController.deleteBankAccount));

// Availability routes
router.get('/availability', asyncHandler(guideController.getAvailability));
router.put('/availability', asyncHandler(guideController.updateAvailability));

// Review routes
router.get('/reviews', asyncHandler(guideController.getReviews));
router.post('/reviews/:id/respond', asyncHandler(guideController.respondToReview));

// Dashboard routes
router.get('/dashboard', asyncHandler(guideController.getDashboard));


// Notification routes
router.get('/notifications', asyncHandler(guideController.getNotifications));
router.put('/notifications/:id/read', asyncHandler(guideController.markNotificationRead));

export default router;
