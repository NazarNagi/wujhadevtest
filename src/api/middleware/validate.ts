import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { ApiResponse } from '../types/responses';

/**
 * Middleware to validate request using express-validator
 * @param validations - Array of validation chains
 */
export function validate(validations: ValidationChain[]) {
  return async (req: Request, res: Response<ApiResponse>, next: NextFunction) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const errorMessages = errors.array().map((error) => {
      if ('msg' in error) {
        return error.msg;
      }
      return 'Validation error';
    });

    res.status(400).json({
      success: false,
      error: {
        message: errorMessages.join(', '),
        code: 'VALIDATION_ERROR',
        details: errors.array(),
      },
    });
  };
}
