import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler, validate, authenticate, requireRole } from '../middleware';
import * as tripController from '../controllers/tripController';

const router = Router();

// Validation schemas
const createTripValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('destination').notEmpty().withMessage('Destination is required'),
  body('durationHours').isNumeric().withMessage('Duration hours must be a number'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('maxParticipants').isInt({ min: 1 }).withMessage('Max participants must be at least 1'),
];

// Public routes
router.get('/', asyncHandler(tripController.searchTrips));
router.get('/featured', asyncHandler(tripController.getFeaturedTrips));
router.get('/destinations', asyncHandler(tripController.getDestinations));
router.get('/:id', asyncHandler(tripController.getTripById));

// Guide-only routes
router.post(
  '/',
  authenticate,
  requireRole('guide'),
  validate(createTripValidation),
  asyncHandler(tripController.createTrip)
);

router.put(
  '/:id',
  authenticate,
  requireRole('guide'),
  asyncHandler(tripController.updateTrip)
);

router.delete(
  '/:id',
  authenticate,
  requireRole('guide'),
  asyncHandler(tripController.deleteTrip)
);

export default router;
