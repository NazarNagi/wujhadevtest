import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/responses';

export function notFoundHandler(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
      code: 'NOT_FOUND',
    },
  });
}
