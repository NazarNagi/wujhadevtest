import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler, validate, authenticate, requireRole } from '../middleware';
import * as bookingController from '../controllers/bookingController';

const router = Router();

// Validation schemas
const createBookingValidation = [
  body('tripId').notEmpty().withMessage('Trip ID is required'),
  body('numberOfPeople').isInt({ min: 1 }).withMessage('Number of people must be at least 1'),
  body('tripDate').isISO8601().withMessage('Valid trip date is required'),
];

// All booking routes require authentication
router.post(
  '/',
  authenticate,
  requireRole('tourist'),  // Only tourists can create bookings
  validate(createBookingValidation),
  asyncHandler(bookingController.createBooking)
);

// Guest booking creation (no auth required)
router.post(
  '/guest',
  validate(createBookingValidation),
  asyncHandler(bookingController.createGuestBooking)
);


router.get(
  '/:id',
  authenticate,
  asyncHandler(bookingController.getBookingById)
);

// Guest lookup by reference (no auth required)
router.get(
  '/reference/:ref',
  asyncHandler(bookingController.getBookingByReference)
);

router.put(
  '/:id/cancel',
  authenticate,
  requireRole('tourist'),  // Only tourists can cancel bookings
  asyncHandler(bookingController.cancelBooking)
);

router.get(
  '/:id/ticket',
  authenticate,
  asyncHandler(bookingController.getTicket)
);

router.get(
  '/:id/invoice',
  authenticate,
  asyncHandler(bookingController.getInvoice)
);

export default router;
