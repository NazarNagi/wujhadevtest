/**
 * Bank Account Service for Guide
 * Handles guide bank account management
 */

import { GuideBankAccount } from '../../models/GuideBankAccount';
import { BankAccountDTO } from '../../types/dto/guide';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  getMockGuideBankAccountsByGuide,
  getMockGuideBankAccountById,
  addMockGuideBankAccount,
  updateMockGuideBankAccount,
  deleteMockGuideBankAccount,
} from '../../repositories/mockData/guideStores';
import { generateId } from '../../utils/generators';
import { GUIDE } from '../../config/constants';

/**
 * Custom error class for bank account errors
 */
export class BankAccountError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'BankAccountError';
  }
}

/**
 * Validates IBAN format (basic Saudi IBAN validation)
 */
function isValidIBAN(iban: string): boolean {
  // Saudi IBAN format: SA followed by 22 alphanumeric characters
  const saudiIbanRegex = /^SA[0-9]{2}[0-9A-Z]{18}$/;
  return saudiIbanRegex.test(iban.replace(/\s/g, '').toUpperCase());
}

/**
 * Adds a new bank account
 * @param guideId - Guide ID
 * @param data - Bank account data
 * @returns Created bank account
 */
export async function addBankAccount(
  guideId: string,
  data: BankAccountDTO
): Promise<GuideBankAccount> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BankAccountError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Validate IBAN
  const normalizedIban = data.iban.replace(/\s/g, '').toUpperCase();
  if (!isValidIBAN(normalizedIban)) {
    throw new BankAccountError('Invalid IBAN format', 'INVALID_IBAN');
  }

  // Check account limit
  const existingAccounts = getMockGuideBankAccountsByGuide(guideId);
  if (existingAccounts.length >= GUIDE.MAX_BANK_ACCOUNTS) {
    throw new BankAccountError(
      `Maximum of ${GUIDE.MAX_BANK_ACCOUNTS} bank accounts allowed`,
      'LIMIT_REACHED'
    );
  }

  // Check for duplicate IBAN
  const duplicateIban = existingAccounts.find(
    (a) => a.iban.toUpperCase() === normalizedIban
  );
  if (duplicateIban) {
    throw new BankAccountError('This IBAN is already registered', 'DUPLICATE_IBAN');
  }

  // If this is the first account or marked as default, make it default
  const isDefault = existingAccounts.length === 0 || data.isDefault;

  // If setting as default, unset other defaults
  if (isDefault) {
    for (const account of existingAccounts) {
      if (account.isDefault) {
        updateMockGuideBankAccount(account.id, { isDefault: false });
      }
    }
  }

  const bankAccount: GuideBankAccount = {
    id: generateId(),
    guideId,
    iban: normalizedIban,
    bankName: data.bankName,
    accountHolderName: data.accountHolderName,
    isDefault: isDefault ?? false,
    isVerified: false, // Will be verified through bank verification process
    createdAt: new Date(),
  };

  addMockGuideBankAccount(bankAccount);

  return bankAccount;
}

/**
 * Gets all bank accounts for a guide
 * @param guideId - Guide ID
 * @returns List of bank accounts
 */
export async function getBankAccounts(guideId: string): Promise<GuideBankAccount[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BankAccountError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  return getMockGuideBankAccountsByGuide(guideId);
}

/**
 * Updates a bank account
 * @param guideId - Guide ID
 * @param accountId - Account ID
 * @param data - Update data
 * @returns Updated bank account
 */
export async function updateBankAccount(
  guideId: string,
  accountId: string,
  data: Partial<BankAccountDTO>
): Promise<GuideBankAccount> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BankAccountError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const account = getMockGuideBankAccountById(accountId);
  if (!account) {
    throw new BankAccountError('Bank account not found', 'ACCOUNT_NOT_FOUND');
  }

  if (account.guideId !== guideId) {
    throw new BankAccountError('Unauthorized: This is not your bank account', 'UNAUTHORIZED');
  }

  // Validate IBAN if being updated
  if (data.iban) {
    const normalizedIban = data.iban.replace(/\s/g, '').toUpperCase();
    if (!isValidIBAN(normalizedIban)) {
      throw new BankAccountError('Invalid IBAN format', 'INVALID_IBAN');
    }

    // Check for duplicate
    const existingAccounts = getMockGuideBankAccountsByGuide(guideId);
    const duplicateIban = existingAccounts.find(
      (a) => a.iban.toUpperCase() === normalizedIban && a.id !== accountId
    );
    if (duplicateIban) {
      throw new BankAccountError('This IBAN is already registered', 'DUPLICATE_IBAN');
    }

    data.iban = normalizedIban;
  }

  const updatedAccount = updateMockGuideBankAccount(accountId, {
    iban: data.iban ?? account.iban,
    bankName: data.bankName ?? account.bankName,
    accountHolderName: data.accountHolderName ?? account.accountHolderName,
    // Reset verification if IBAN changed
    isVerified: data.iban ? false : account.isVerified,
  });

  if (!updatedAccount) {
    throw new BankAccountError('Failed to update bank account', 'UPDATE_FAILED');
  }

  return updatedAccount;
}

/**
 * Deletes a bank account
 * @param guideId - Guide ID
 * @param accountId - Account ID
 */
export async function deleteBankAccount(guideId: string, accountId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BankAccountError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const account = getMockGuideBankAccountById(accountId);
  if (!account) {
    throw new BankAccountError('Bank account not found', 'ACCOUNT_NOT_FOUND');
  }

  if (account.guideId !== guideId) {
    throw new BankAccountError('Unauthorized: This is not your bank account', 'UNAUTHORIZED');
  }

  // Check if this is the only account
  const existingAccounts = getMockGuideBankAccountsByGuide(guideId);
  if (existingAccounts.length === 1) {
    throw new BankAccountError(
      'Cannot delete the only bank account. Add another account first.',
      'LAST_ACCOUNT'
    );
  }

  // If deleting default account, set another as default
  if (account.isDefault) {
    const otherAccount = existingAccounts.find((a) => a.id !== accountId);
    if (otherAccount) {
      updateMockGuideBankAccount(otherAccount.id, { isDefault: true });
    }
  }

  const deleted = deleteMockGuideBankAccount(accountId);
  if (!deleted) {
    throw new BankAccountError('Failed to delete bank account', 'DELETE_FAILED');
  }
}

/**
 * Sets a bank account as default
 * @param guideId - Guide ID
 * @param accountId - Account ID
 */
export async function setDefaultBankAccount(guideId: string, accountId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BankAccountError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const account = getMockGuideBankAccountById(accountId);
  if (!account) {
    throw new BankAccountError('Bank account not found', 'ACCOUNT_NOT_FOUND');
  }

  if (account.guideId !== guideId) {
    throw new BankAccountError('Unauthorized: This is not your bank account', 'UNAUTHORIZED');
  }

  if (account.isDefault) {
    return; // Already default
  }

  // Unset current default
  const existingAccounts = getMockGuideBankAccountsByGuide(guideId);
  for (const acc of existingAccounts) {
    if (acc.isDefault) {
      updateMockGuideBankAccount(acc.id, { isDefault: false });
    }
  }

  // Set new default
  updateMockGuideBankAccount(accountId, { isDefault: true });
}
