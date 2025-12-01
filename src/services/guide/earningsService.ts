/**
 * Earnings Service for Guide
 * Handles earnings tracking and history
 */

import { GuideEarnings } from '../../models/GuideEarnings';
import { Transaction, TransactionType, TransactionStatus } from '../../models/Transaction';
import { Currency, BookingStatus } from '../../types/enums';
import { DateFilters, TransactionFilters, TripEarnings, MonthlyEarnings } from '../../types/dto/guide';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTripById, getMockTripsByGuide } from '../../repositories/mockData/trips';
import { getMockBookingsByTrip } from '../../repositories/mockData/bookings';
import {
  getMockGuideEarnings,
  getMockTransactionsByGuide,
  getMockTransactionById,
} from '../../repositories/mockData/guideStores';
import { PLATFORM } from '../../config/constants';

/**
 * Custom error class for earnings errors
 */
export class EarningsError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'EarningsError';
  }
}

/**
 * Gets earnings summary for a guide
 * @param guideId - Guide ID
 * @returns Guide earnings summary
 */
export async function getEarningsSummary(guideId: string): Promise<GuideEarnings> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new EarningsError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const earnings = getMockGuideEarnings(guideId);

  if (!earnings) {
    // Return default earnings if not found
    return {
      guideId,
      totalEarnings: 0,
      pendingEarnings: 0,
      availableBalance: 0,
      totalWithdrawn: 0,
      platformFeePercentage: PLATFORM.PLATFORM_FEE_PERCENTAGE,
      currency: Currency.SAR,
    };
  }

  return earnings;
}

/**
 * Gets earnings history with optional filters
 * @param guideId - Guide ID
 * @param filters - Date filters
 * @returns List of earning transactions
 */
export async function getEarningsHistory(guideId: string, filters?: DateFilters): Promise<Transaction[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new EarningsError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  let transactions = getMockTransactionsByGuide(guideId).filter(
    (t) => t.type === TransactionType.EARNING
  );

  // Apply date filters
  if (filters?.from) {
    transactions = transactions.filter((t) => new Date(t.createdAt) >= new Date(filters.from!));
  }

  if (filters?.to) {
    transactions = transactions.filter((t) => new Date(t.createdAt) <= new Date(filters.to!));
  }

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const start = (page - 1) * limit;

  return transactions.slice(start, start + limit);
}

/**
 * Gets earnings for a specific trip
 * @param guideId - Guide ID
 * @param tripId - Trip ID
 * @returns Trip earnings
 */
export async function getEarningsByTrip(guideId: string, tripId: string): Promise<TripEarnings> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new EarningsError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const trip = getMockTripById(tripId);
  if (!trip) {
    throw new EarningsError('Trip not found', 'TRIP_NOT_FOUND');
  }

  if (trip.guideId !== guideId) {
    throw new EarningsError('Unauthorized: This is not your trip', 'UNAUTHORIZED');
  }

  const bookings = getMockBookingsByTrip(tripId);
  const completedBookings = bookings.filter((b) => b.status === BookingStatus.COMPLETED);

  const grossEarnings = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const platformFees = (grossEarnings * PLATFORM.PLATFORM_FEE_PERCENTAGE) / 100;
  const netEarnings = grossEarnings - platformFees;

  return {
    tripId,
    tripTitle: trip.title,
    totalBookings: completedBookings.length,
    grossEarnings,
    platformFees,
    netEarnings,
    currency: Currency.SAR,
  };
}

/**
 * Gets monthly earnings
 * @param guideId - Guide ID
 * @param month - Month (1-12)
 * @param year - Year
 * @returns Monthly earnings
 */
export async function getMonthlyEarnings(
  guideId: string,
  month: number,
  year: number
): Promise<MonthlyEarnings> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new EarningsError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const transactions = getMockTransactionsByGuide(guideId);

  // Filter transactions for the specified month
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59);

  const monthTransactions = transactions.filter((t) => {
    const txDate = new Date(t.createdAt);
    return txDate >= monthStart && txDate <= monthEnd;
  });

  // Calculate totals
  const earnings = monthTransactions.filter((t) => t.type === TransactionType.EARNING);
  const platformFees = monthTransactions.filter((t) => t.type === TransactionType.PLATFORM_FEE);
  const withdrawals = monthTransactions.filter((t) => t.type === TransactionType.WITHDRAWAL);

  const grossEarnings = earnings.reduce((sum, t) => sum + t.amount, 0);
  const totalPlatformFees = Math.abs(platformFees.reduce((sum, t) => sum + t.amount, 0));
  const netEarnings = grossEarnings - totalPlatformFees;
  const totalWithdrawals = Math.abs(withdrawals.reduce((sum, t) => sum + t.amount, 0));

  return {
    month,
    year,
    grossEarnings,
    platformFees: totalPlatformFees,
    netEarnings,
    withdrawals: totalWithdrawals,
    bookingCount: earnings.length,
    currency: Currency.SAR,
  };
}

/**
 * Gets all transactions with optional filters
 * @param guideId - Guide ID
 * @param filters - Transaction filters
 * @returns List of transactions
 */
export async function getTransactions(guideId: string, filters?: TransactionFilters): Promise<Transaction[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new EarningsError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  let transactions = getMockTransactionsByGuide(guideId);

  // Apply filters
  if (filters?.type) {
    transactions = transactions.filter((t) => t.type === filters.type);
  }

  if (filters?.status) {
    transactions = transactions.filter((t) => t.status === filters.status);
  }

  if (filters?.from) {
    transactions = transactions.filter((t) => new Date(t.createdAt) >= new Date(filters.from!));
  }

  if (filters?.to) {
    transactions = transactions.filter((t) => new Date(t.createdAt) <= new Date(filters.to!));
  }

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const start = (page - 1) * limit;

  return transactions.slice(start, start + limit);
}

/**
 * Gets transaction details
 * @param guideId - Guide ID
 * @param transactionId - Transaction ID
 * @returns Transaction details
 */
export async function getTransactionDetails(guideId: string, transactionId: string): Promise<Transaction> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new EarningsError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const transaction = getMockTransactionById(transactionId);

  if (!transaction) {
    throw new EarningsError('Transaction not found', 'TRANSACTION_NOT_FOUND');
  }

  if (transaction.guideId !== guideId) {
    throw new EarningsError('Unauthorized: This is not your transaction', 'UNAUTHORIZED');
  }

  return transaction;
}
