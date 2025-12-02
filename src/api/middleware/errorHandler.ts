import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/responses';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void {
  console.error('API Error:', err);

  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code || 'API_ERROR',
      },
    });
    return;
  }

  // Handle validation errors from express-validator
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: {
        message: err.message,
        code: 'VALIDATION_ERROR',
      },
    });
    return;
  }

  // Handle service-level errors with error codes
  const serviceError = err as any;
  if (serviceError.code) {
    let statusCode = 500;
    switch (serviceError.code) {
      case 'NOT_FOUND':
      case 'TOURIST_NOT_FOUND':
      case 'TRIP_NOT_FOUND':
        statusCode = 404;
        break;
      case 'VALIDATION_ERROR':
      case 'EMAIL_EXISTS':
      case 'INVALID_CREDENTIALS':
      case 'EMAIL_NOT_VERIFIED':
      case 'ALREADY_VERIFIED':
      case 'INVALID_PASSWORD':
      case 'WEAK_PASSWORD':
      case 'TRIP_NOT_AVAILABLE':
      case 'ALREADY_IN_WISHLIST':
      case 'NOT_IN_WISHLIST':
        statusCode = 400;
        break;
      case 'UNAUTHORIZED':
      case 'INVALID_TOKEN':
      case 'NO_SESSION':
      case 'SESSION_EXPIRED':
        statusCode = 401;
        break;
      case 'FORBIDDEN':
        statusCode = 403;
        break;
    }
    res.status(statusCode).json({
      success: false,
      error: {
        message: serviceError.message || 'An error occurred',
        code: serviceError.code,
      },
    });
    return;
  }

  // Default internal server error
  res.status(500).json({
    success: false,
    error: {
      message: err.message || 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
  });
}
