import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types/responses';
import * as touristProfileService from '../../services/tourist/profileService';
import * as touristBookingService from '../../services/tourist/bookingService';
import * as touristReviewService from '../../services/tourist/reviewService';
import * as touristWishlistService from '../../services/tourist/wishlistService';

// Profile endpoints
export async function getProfile(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const profile = await touristProfileService.getTouristProfile(touristId);

  res.json({
    success: true,
    data: profile,
  });
}

export async function updateProfile(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const profileData = req.body;

  const profile = await touristProfileService.updateTouristProfile(touristId, profileData);

  res.json({
    success: true,
    data: profile,
  });
}

// Booking endpoints
export async function getBookings(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const filters = {
    status: req.query.status as string,
    dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
    dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const bookings = await touristBookingService.getMyBookings(touristId, filters);

  // Get total count of bookings for this tourist (without pagination)
  const allBookings = await touristBookingService.getMyBookings(touristId, {
    status: filters.status,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  });

  const total = allBookings.length;
  const totalPages = Math.ceil(total / filters.limit);

  res.json({
    success: true,
    data: {
      data: bookings,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages,
    },
  });
}

// Review endpoints
export async function getReviews(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;

  const reviews = await touristReviewService.getMyReviews(touristId);

  res.json({
    success: true,
    data: reviews,
  });
}

export async function createReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { tripId, guideId, rating, title, comment, images } = req.body;

  const review = await touristReviewService.createReview(touristId, {
    tripId,
    guideId,
    rating,
    title,
    comment,
    images,
  });

  res.status(201).json({
    success: true,
    data: review,
  });
}

export async function updateReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { id } = req.params;
  const updateData = req.body;

  const review = await touristReviewService.updateReview(touristId, id, updateData);

  res.json({
    success: true,
    data: review,
  });
}

export async function deleteReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { id } = req.params;

  await touristReviewService.deleteReview(touristId, id);

  res.json({
    success: true,
    data: { message: 'Review deleted successfully' },
  });
}


// Wishlist endpoints
export async function getWishlist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;

  const wishlist = await touristWishlistService.getWishlist(touristId);

  res.json({
    success: true,
    data: wishlist,
  });
}

export async function addToWishlist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { tripId } = req.params;

  await touristWishlistService.addToWishlist(touristId, tripId);

  res.status(201).json({
    success: true,
    data: { message: 'Trip added to wishlist' },
  });
}

export async function removeFromWishlist(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { tripId } = req.params;

  await touristWishlistService.removeFromWishlist(touristId, tripId);

  res.json({
    success: true,
    data: { message: 'Trip removed from wishlist' },
  });
}
