import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler, validate, authenticate } from '../middleware';
import * as reviewController from '../controllers/reviewController';

const router = Router();

// Validation schemas
const createReviewValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title').notEmpty().withMessage('Title is required'),
  body('comment').notEmpty().withMessage('Comment is required'),
];

const reportReviewValidation = [
  body('reason').notEmpty().withMessage('Reason is required'),
];

// Create review (requires authentication)
router.post(
  '/',
  authenticate,
  validate(createReviewValidation),
  asyncHandler(reviewController.createReview)
);

// Get trip reviews (public)
router.get(
  '/trip/:tripId',
  asyncHandler(reviewController.getTripReviews)
);

// Get guide reviews (public)
router.get(
  '/guide/:guideId',
  asyncHandler(reviewController.getGuideReviews)
);

// Report review (requires authentication)
router.post(
  '/:id/report',
  authenticate,
  validate(reportReviewValidation),
  asyncHandler(reviewController.reportReview)
);

export default router;
