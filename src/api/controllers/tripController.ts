import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types/responses';
import * as tripDiscoveryService from '../../services/tourist/tripDiscoveryService';
import * as guideTripManagement from '../../services/guide/tripManagementService';
import { TripSearchFilters } from '../../types/dto';

// Public: Search trips
export async function searchTrips(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const filters: TripSearchFilters = {
    query: req.query.query as string,
    destination: req.query.destination as string,
    priceMin: req.query.priceMin ? Number(req.query.priceMin) : undefined,
    priceMax: req.query.priceMax ? Number(req.query.priceMax) : undefined,
    duration: req.query.duration as string,
    rating: req.query.rating ? Number(req.query.rating) : undefined,
    dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
    dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
    language: req.query.language as string,
    guideId: req.query.guideId as string,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const result = await tripDiscoveryService.searchTrips(filters);

  // Return paginated format that frontend expects: { data: [...], total, page, limit, totalPages }
  res.json({
    success: true,
    data: {
      data: result.data,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: Math.ceil(result.total / result.limit),
    },
  });
}

// Public: Get featured trips (popular trips)
export async function getFeaturedTrips(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const trips = await tripDiscoveryService.getPopularTrips(limit);

  res.json({
    success: true,
    data: trips,
  });
}

// Public: Get destinations
export async function getDestinations(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const destinations = await tripDiscoveryService.getAvailableDestinations();

  res.json({
    success: true,
    data: destinations,
  });
}

// Public: Get trip details
export async function getTripById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { id } = req.params;

  const trip = await tripDiscoveryService.getTripDetails(id);

  res.json({
    success: true,
    data: trip,
  });
}

// Public: Get trips by guide
export async function getTripsByGuidePublic(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { id } = req.params;
  const trips = await tripDiscoveryService.getTripsByGuide(id);

  res.json({
    success: true,
    data: trips,
  });
}

// Guide: Create trip
export async function createTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const tripData = req.body;

  const trip = await guideTripManagement.createTrip(guideId, tripData);

  res.status(201).json({
    success: true,
    data: trip,
  });
}

// Guide: Update trip
export async function updateTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;
  const tripData = req.body;

  const trip = await guideTripManagement.updateTrip(guideId, id, tripData);

  res.json({
    success: true,
    data: trip,
  });
}

// Guide: Delete trip
export async function deleteTrip(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const guideId = req.user!.id;
  const { id } = req.params;

  await guideTripManagement.deleteTrip(guideId, id);

  res.json({
    success: true,
    data: { message: 'Trip deleted successfully' },
  });
}
