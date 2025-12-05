import { Router } from 'express';
import { asyncHandler, authenticate, requireRole } from '../middleware';
import * as touristController from '../controllers/touristController';

const router = Router();

// All tourist routes require authentication and tourist role
router.use(authenticate);
router.use(requireRole('tourist'));

// Profile routes
router.get('/profile', asyncHandler(touristController.getProfile));
router.put('/profile', asyncHandler(touristController.updateProfile));

// Booking routes
router.get('/bookings', asyncHandler(touristController.getBookings));

// Review routes
router.get('/reviews', asyncHandler(touristController.getReviews));
router.post('/reviews', asyncHandler(touristController.createReview));
router.put('/reviews/:id', asyncHandler(touristController.updateReview));
router.delete('/reviews/:id', asyncHandler(touristController.deleteReview));

// Wishlist routes
router.get('/wishlist', asyncHandler(touristController.getWishlist));
router.post('/wishlist/:tripId', asyncHandler(touristController.addToWishlist));
router.delete('/wishlist/:tripId', asyncHandler(touristController.removeFromWishlist));

export default router;
