/**
 * Payout Service for Guide
 * Handles withdrawal requests and payout history
 */

import { WithdrawalRequest, WithdrawalStatus } from '../../models/WithdrawalRequest';
import { TransactionType, TransactionStatus } from '../../models/Transaction';
import { Currency } from '../../types/enums';
import { WithdrawalRequestDTO } from '../../types/dto/guide';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  getMockGuideEarnings,
  updateMockGuideEarnings,
  getMockWithdrawalRequestsByGuide,
  getMockWithdrawalRequestById,
  addMockWithdrawalRequest,
  updateMockWithdrawalRequest,
  getMockGuideBankAccountById,
  addMockTransaction,
} from '../../repositories/mockData/guideStores';
import { generateId } from '../../utils/generators';
import { PLATFORM } from '../../config/constants';

/**
 * Custom error class for payout errors
 */
export class PayoutError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'PayoutError';
  }
}

/**
 * Requests a withdrawal
 * @param guideId - Guide ID
 * @param data - Withdrawal request data
 * @returns Created withdrawal request
 */
export async function requestWithdrawal(
  guideId: string,
  data: WithdrawalRequestDTO
): Promise<WithdrawalRequest> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new PayoutError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Validate amount
  if (data.amount < PLATFORM.MINIMUM_WITHDRAWAL) {
    throw new PayoutError(
      `Minimum withdrawal amount is ${PLATFORM.MINIMUM_WITHDRAWAL} SAR`,
      'BELOW_MINIMUM'
    );
  }

  // Check available balance
  const earnings = getMockGuideEarnings(guideId);
  if (!earnings || earnings.availableBalance < data.amount) {
    throw new PayoutError('Insufficient available balance', 'INSUFFICIENT_BALANCE');
  }

  // Get bank account
  const bankAccount = getMockGuideBankAccountById(data.bankAccountId);
  if (!bankAccount || bankAccount.guideId !== guideId) {
    throw new PayoutError('Bank account not found', 'BANK_ACCOUNT_NOT_FOUND');
  }

  if (!bankAccount.isVerified) {
    throw new PayoutError('Bank account is not verified', 'ACCOUNT_NOT_VERIFIED');
  }

  // Check for pending withdrawals
  const existingWithdrawals = getMockWithdrawalRequestsByGuide(guideId);
  const hasPending = existingWithdrawals.some(
    (w) => w.status === WithdrawalStatus.PENDING || w.status === WithdrawalStatus.PROCESSING
  );

  if (hasPending) {
    throw new PayoutError(
      'You already have a pending withdrawal request',
      'PENDING_EXISTS'
    );
  }

  // Create withdrawal request
  const withdrawal: WithdrawalRequest = {
    id: generateId(),
    guideId,
    amount: data.amount,
    currency: Currency.SAR,
    iban: bankAccount.iban,
    bankName: bankAccount.bankName,
    accountHolderName: bankAccount.accountHolderName,
    status: WithdrawalStatus.PENDING,
    requestedAt: new Date(),
  };

  addMockWithdrawalRequest(withdrawal);

  // Update available balance
  updateMockGuideEarnings(guideId, {
    availableBalance: earnings.availableBalance - data.amount,
  });

  // Add withdrawal transaction
  addMockTransaction({
    id: generateId(),
    guideId,
    bookingId: '',
    type: TransactionType.WITHDRAWAL,
    amount: -data.amount,
    currency: Currency.SAR,
    description: `Withdrawal to ${bankAccount.iban}`,
    status: TransactionStatus.PENDING,
    createdAt: new Date(),
  });

  return withdrawal;
}

/**
 * Gets withdrawal history for a guide
 * @param guideId - Guide ID
 * @returns List of withdrawal requests
 */
export async function getWithdrawalHistory(guideId: string): Promise<WithdrawalRequest[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new PayoutError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const withdrawals = getMockWithdrawalRequestsByGuide(guideId);

  // Sort by date descending
  return withdrawals.sort(
    (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
  );
}

/**
 * Gets withdrawal status
 * @param guideId - Guide ID
 * @param withdrawalId - Withdrawal ID
 * @returns Withdrawal request
 */
export async function getWithdrawalStatus(
  guideId: string,
  withdrawalId: string
): Promise<WithdrawalRequest> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new PayoutError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);

  if (!withdrawal) {
    throw new PayoutError('Withdrawal request not found', 'WITHDRAWAL_NOT_FOUND');
  }

  if (withdrawal.guideId !== guideId) {
    throw new PayoutError('Unauthorized: This is not your withdrawal request', 'UNAUTHORIZED');
  }

  return withdrawal;
}

/**
 * Cancels a pending withdrawal request
 * @param guideId - Guide ID
 * @param withdrawalId - Withdrawal ID
 */
export async function cancelWithdrawalRequest(guideId: string, withdrawalId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new PayoutError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const withdrawal = getMockWithdrawalRequestById(withdrawalId);

  if (!withdrawal) {
    throw new PayoutError('Withdrawal request not found', 'WITHDRAWAL_NOT_FOUND');
  }

  if (withdrawal.guideId !== guideId) {
    throw new PayoutError('Unauthorized: This is not your withdrawal request', 'UNAUTHORIZED');
  }

  if (withdrawal.status !== WithdrawalStatus.PENDING) {
    throw new PayoutError(
      'Only pending withdrawals can be cancelled',
      'CANNOT_CANCEL'
    );
  }

  // Update withdrawal status
  updateMockWithdrawalRequest(withdrawalId, {
    status: WithdrawalStatus.CANCELLED,
  });

  // Restore available balance
  const earnings = getMockGuideEarnings(guideId);
  if (earnings) {
    updateMockGuideEarnings(guideId, {
      availableBalance: earnings.availableBalance + withdrawal.amount,
    });
  }
}
