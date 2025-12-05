import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { API_CONFIG } from '../config';
import { ApiError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'tourist' | 'guide' | 'admin';
  };
  file?: any;
  files?: any[] | { [fieldname: string]: any[] };
}

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'No token provided', 'UNAUTHORIZED');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, API_CONFIG.JWT_SECRET) as any;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch (error) {
    throw new ApiError(401, 'Invalid token', 'INVALID_TOKEN');
  }
}

export function requireRole(...roles: ('tourist' | 'guide' | 'admin')[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, 'Not authenticated', 'UNAUTHORIZED');
    }
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'Insufficient permissions', 'FORBIDDEN');
    }
    next();
  };
}
