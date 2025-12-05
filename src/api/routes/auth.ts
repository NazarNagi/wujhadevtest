import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler, validate, authenticate } from '../middleware';
import * as authController from '../controllers/authController';

const router = Router();

// Validation schemas
const touristRegisterValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
];

const guideRegisterValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const passwordResetRequestValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
];

const passwordResetConfirmValidation = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

// Tourist auth routes
router.post(
  '/tourist/register',
  validate(touristRegisterValidation),
  asyncHandler(authController.registerTourist)
);

router.post(
  '/tourist/login',
  validate(loginValidation),
  asyncHandler(authController.loginTourist)
);

// Guide auth routes
router.post(
  '/guide/register',
  validate(guideRegisterValidation),
  asyncHandler(authController.registerGuide)
);

router.post(
  '/guide/login',
  validate(loginValidation),
  asyncHandler(authController.loginGuide)
);

// Admin auth routes
router.post(
  '/admin/login',
  validate(loginValidation),
  asyncHandler(authController.loginAdmin)
);

// Logout (all users)
router.post('/logout', authenticate, asyncHandler(authController.logout));

// Get current user
router.get('/me', authenticate, asyncHandler(authController.getCurrentUser));

// Password reset
router.post(
  '/password-reset/request',
  validate(passwordResetRequestValidation),
  asyncHandler(authController.requestPasswordReset)
);

router.post(
  '/password-reset/confirm',
  validate(passwordResetConfirmValidation),
  asyncHandler(authController.confirmPasswordReset)
);

// Email verification
router.post('/verify-email', asyncHandler(authController.verifyEmail));
router.post('/resend-verification', asyncHandler(authController.resendVerification));

export default router;
