import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types/responses';
import * as reviewService from '../../services/tourist/reviewService';
import * as guideReviewService from '../../services/guide/reviewManagementService';

// Create review
export async function createReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { tripId, guideId, rating, title, comment, images } = req.body;

  const review = await reviewService.createReview(touristId, {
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

// Get trip reviews (public)
export async function getTripReviews(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { tripId } = req.params;
  const page = req.query.page ? Number(req.query.page) : 1;
  const limit = req.query.limit ? Number(req.query.limit) : 10;

  const result = await reviewService.getTripReviews(tripId, page, limit);

  res.json({
    success: true,
    data: result.data,
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
    },
  });
}

// Get guide reviews (public)
export async function getGuideReviews(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { guideId } = req.params;
  const page = req.query.page ? Number(req.query.page) : 1;
  const limit = req.query.limit ? Number(req.query.limit) : 10;

  const result = await reviewService.getGuideReviews(guideId, page, limit);

  res.json({
    success: true,
    data: result.data,
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
    },
  });
}

// Report review
export async function reportReview(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { id } = req.params;
  const { reason } = req.body;
  const reporterId = req.user!.id;

  // Use the guide's reportReview function which is available
  await guideReviewService.reportReview(reporterId, id, reason);

  res.json({
    success: true,
    data: { message: 'Review reported successfully' },
  });
}
