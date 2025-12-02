import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types/responses';
import * as bookingService from '../../services/tourist/bookingService';
import * as guestBookingService from '../../services/tourist/guestBookingService';
import * as bookingLookupService from '../../services/tourist/bookingLookupService';
import * as ticketService from '../../services/tourist/ticketService';

// Create booking (for authenticated tourists)
export async function createBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { tripId, numberOfPeople, tripDate, specialRequests } = req.body;

  const booking = await bookingService.createBooking(touristId, {
    tripId,
    numberOfPeople,
    tripDate: new Date(tripDate),
    specialRequests,
  });

  res.status(201).json({
    success: true,
    data: booking,
  });
}

// Get booking by ID
export async function getBookingById(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { id } = req.params;

  const booking = await bookingService.getBookingDetails(touristId, id);

  res.json({
    success: true,
    data: booking,
  });
}

// Get booking by reference (for guest lookups)
export async function getBookingByReference(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { ref } = req.params;
  const { email } = req.query;

  const booking = await bookingLookupService.lookupBooking({
    bookingReference: ref,
    email: email as string,
  });

  res.json({
    success: true,
    data: booking,
  });
}

// Cancel booking
export async function cancelBooking(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const touristId = req.user!.id;
  const { id } = req.params;
  const { reason } = req.body;

  const result = await bookingService.cancelBooking(touristId, id, reason);

  res.json({
    success: true,
    data: result,
  });
}

// Get ticket for booking
export async function getTicket(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> {
  const { id } = req.params;

  const ticket = await ticketService.getTicketByBooking(id);

  res.json({
    success: true,
    data: ticket,
  });
}
