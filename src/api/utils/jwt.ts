import jwt from 'jsonwebtoken';
import { API_CONFIG } from '../config';

export interface JwtPayload {
  id: string;
  email: string;
  role: 'tourist' | 'guide' | 'admin';
}

/**
 * Generate a JWT token for a user
 * @param payload - User data to encode in the token
 * @returns JWT token string
 */
export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, API_CONFIG.JWT_SECRET, {
    expiresIn: API_CONFIG.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

/**
 * Verify and decode a JWT token
 * @param token - JWT token to verify
 * @returns Decoded payload or null if invalid
 */
export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, API_CONFIG.JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Decode a JWT token without verification (for debugging)
 * @param token - JWT token to decode
 * @returns Decoded payload or null if invalid
 */
export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
}
