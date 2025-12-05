import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse, AuthResponse } from '../types/responses';
import { generateToken } from '../utils/jwt';
import * as touristAuthService from '../../services/tourist/authService';
import * as guideAuthService from '../../services/guide/authService';
import * as adminAuthService from '../../services/admin/authService';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockAdminById } from '../../repositories/mockData/admins';

// Tourist Registration
export async function registerTourist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<AuthResponse>>
): Promise<void> {
  const { email, password, firstName, lastName, phone, nationality, preferredLanguage } = req.body;

  const tourist = await touristAuthService.registerTourist({
    email,
    password,
    firstName,
    lastName,
    phone,
    nationality,
    preferredLanguage,
  });

  const token = generateToken({
    id: tourist.id,
    email: tourist.email,
    role: 'tourist',
  });

  res.status(201).json({
    success: true,
    data: {
      token,
      user: {
        id: tourist.id,
        email: tourist.email,
        firstName: tourist.firstName,
        lastName: tourist.lastName,
        role: 'tourist',
      },
    },
  });
}

// Tourist Login
export async function loginTourist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<AuthResponse>>
): Promise<void> {
  const { email, password } = req.body;

  const result = await touristAuthService.loginTourist(email, password);

  const token = generateToken({
    id: result.tourist.id,
    email: result.tourist.email,
    role: 'tourist',
  });

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: result.tourist.id,
        email: result.tourist.email,
        firstName: result.tourist.firstName,
        lastName: result.tourist.lastName,
        role: 'tourist',
      },
    },
  });
}

// Guide Registration
export async function registerGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<AuthResponse>>
): Promise<void> {
  const { email, password, firstName, lastName, phone, bio, languages, specialties, hourlyRate } =
    req.body;

  const guide = await guideAuthService.registerGuide({
    email,
    password,
    firstName,
    lastName,
    phone,
    bio,
    languages,
    specialties,
    hourlyRate,
  });

  const token = generateToken({
    id: guide.id,
    email: guide.email,
    role: 'guide',
  });

  res.status(201).json({
    success: true,
    data: {
      token,
      user: {
        id: guide.id,
        email: guide.email,
        firstName: guide.firstName,
        lastName: guide.lastName,
        role: 'guide',
      },
    },
  });
}

// Guide Login
export async function loginGuide(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<AuthResponse>>
): Promise<void> {
  const { email, password } = req.body;

  const result = await guideAuthService.loginGuide(email, password);

  const token = generateToken({
    id: result.guide.id,
    email: result.guide.email,
    role: 'guide',
  });

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: result.guide.id,
        email: result.guide.email,
        firstName: result.guide.firstName,
        lastName: result.guide.lastName,
        role: 'guide',
      },
    },
  });
}

// Admin Login
export async function loginAdmin(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<AuthResponse>>
): Promise<void> {
  const { email, password } = req.body;

  const result = await adminAuthService.loginAdmin(email, password);

  if (!result.success || !result.admin) {
    res.status(401).json({
      success: false,
      error: {
        message: result.error || 'Invalid credentials',
        code: 'INVALID_CREDENTIALS',
      },
    });
    return;
  }

  const token = generateToken({
    id: result.admin.id,
    email: result.admin.email,
    role: 'admin',
  });

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: result.admin.id,
        email: result.admin.email,
        firstName: result.admin.firstName,
        lastName: result.admin.lastName,
        role: 'admin',
      },
    },
  });
}

// Logout (works for all users)
export async function logout(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const user = req.user;

  if (!user) {
    res.status(401).json({
      success: false,
      error: {
        message: 'Not authenticated',
        code: 'UNAUTHORIZED',
      },
    });
    return;
  }

  try {
    switch (user.role) {
      case 'tourist':
        await touristAuthService.logoutTourist(user.id);
        break;
      case 'guide':
        await guideAuthService.logoutGuide(user.id);
        break;
      case 'admin':
        await adminAuthService.logoutAdmin(user.id);
        break;
    }

    res.json({
      success: true,
      data: { message: 'Logged out successfully' },
    });
  } catch (error) {
    res.json({
      success: true,
      data: { message: 'Logged out successfully' },
    });
  }
}

// Get current user (me endpoint)
export async function getCurrentUser(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const user = req.user;

  if (!user) {
    res.status(401).json({
      success: false,
      error: {
        message: 'Not authenticated',
        code: 'UNAUTHORIZED',
      },
    });
    return;
  }

  let userData: any;

  switch (user.role) {
    case 'tourist':
      const tourist = getMockTouristById(user.id);
      if (tourist) {
        const { password, resetPasswordToken, resetPasswordExpiry, emailVerificationToken, ...publicTourist } = tourist;
        userData = { ...publicTourist, role: 'tourist' };
      }
      break;
    case 'guide':
      const guide = getMockGuideById(user.id);
      if (guide) {
        const { password, resetPasswordToken, resetPasswordExpiry, emailVerificationToken, ...publicGuide } = guide;
        userData = { ...publicGuide, role: 'guide' };
      }
      break;
    case 'admin':
      const admin = getMockAdminById(user.id);
      if (admin) {
        const { passwordHash, ...publicAdmin } = admin;
        userData = { ...publicAdmin, role: 'admin' };
      }
      break;
  }

  if (!userData) {
    res.status(404).json({
      success: false,
      error: {
        message: 'User not found',
        code: 'NOT_FOUND',
      },
    });
    return;
  }

  res.json({
    success: true,
    data: userData,
  });
}

// Password reset request (supports tourist & guide; always returns success to avoid email enumeration)
export async function requestPasswordReset(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { email } = req.body;

  await Promise.allSettled([
    touristAuthService.forgotPassword(email),
    guideAuthService.forgotPassword(email),
  ]);

  res.json({
    success: true,
    data: { message: 'If the email exists, a reset link has been sent' },
  });
}

// Password reset confirm
export async function confirmPasswordReset(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { token, password } = req.body;

  const results = await Promise.allSettled([
    touristAuthService.resetPassword(token, password),
    guideAuthService.resetPassword(token, password),
  ]);

  const succeeded = results.some((r) => r.status === 'fulfilled');
  if (!succeeded) {
    res.status(400).json({
      success: false,
      error: { message: 'Invalid or expired token', code: 'INVALID_TOKEN' },
    });
    return;
  }

  res.json({
    success: true,
    data: { message: 'Password reset successfully' },
  });
}

// Email verification
export async function verifyEmail(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { token } = req.body;

  const results = await Promise.allSettled([
    touristAuthService.verifyEmail(token),
    guideAuthService.verifyEmail(token),
  ]);

  const succeeded = results.some((r) => r.status === 'fulfilled');
  if (!succeeded) {
    res.status(400).json({
      success: false,
      error: { message: 'Invalid or expired token', code: 'INVALID_TOKEN' },
    });
    return;
  }

  res.json({
    success: true,
    data: { message: 'Email verified successfully' },
  });
}

// Resend verification email
export async function resendVerification(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { email } = req.body;

  const results = await Promise.allSettled([
    touristAuthService.resendVerificationEmail(email),
    guideAuthService.resendVerificationEmail(email),
  ]);

  const succeeded = results.some((r) => r.status === 'fulfilled');
  if (!succeeded) {
    // Still return success to avoid leaking whether an email exists
    res.json({
      success: true,
      data: { message: 'If the email exists, a verification email has been sent' },
    });
    return;
  }

  res.json({
    success: true,
    data: { message: 'Verification email sent' },
  });
}