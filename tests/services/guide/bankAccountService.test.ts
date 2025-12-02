/**
 * Tests for Guide Bank Account Service
 */

import {
  addBankAccount,
  getBankAccounts,
  updateBankAccount,
  deleteBankAccount,
  setDefaultBankAccount,
  BankAccountError,
} from '../../../src/services/guide/bankAccountService';
import { resetMockGuides, addMockGuide } from '../../../src/repositories/mockData/guides';
import {
  resetMockGuideBankAccounts,
  addMockGuideBankAccount,
  getMockGuideBankAccountsByGuide,
} from '../../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole } from '../../../src/types/enums';
import { GUIDE } from '../../../src/config/constants';

describe('Guide Bank Account Service', () => {
  const testGuideId = 'guide-bank-001';

  const testGuide = {
    id: testGuideId,
    email: 'bank.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Bank',
    lastName: 'Guide',
    bio: 'Test guide for bank accounts',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours'],
    hourlyRate: 200,
    rating: 4.5,
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    availableHours: {
      sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
    },
    completedTours: 50,
    reviewCount: 25,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const validBankAccountData = {
    iban: 'SA03800000006080101675',
    bankName: 'Al Rajhi Bank',
    accountHolderName: 'Bank Guide',
    isDefault: true,
  };

  beforeEach(() => {
    resetMockGuides();
    resetMockGuideBankAccounts();
    addMockGuide(testGuide as any);
  });

  describe('addBankAccount', () => {
    it('should add a new bank account successfully', async () => {
      const account = await addBankAccount(testGuideId, validBankAccountData);

      expect(account).toBeDefined();
      expect(account.iban).toBe('SA03800000006080101675');
      expect(account.bankName).toBe('Al Rajhi Bank');
      expect(account.accountHolderName).toBe('Bank Guide');
      expect(account.isDefault).toBe(true);
      expect(account.isVerified).toBe(false);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(addBankAccount('non-existent', validBankAccountData)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should throw error for invalid IBAN format', async () => {
      const invalidData = { ...validBankAccountData, iban: 'INVALID123' };
      
      await expect(addBankAccount(testGuideId, invalidData)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should normalize IBAN to uppercase and remove spaces', async () => {
      const dataWithSpaces = { ...validBankAccountData, iban: 'sa03 8000 0000 6080 1016 75' };
      
      const account = await addBankAccount(testGuideId, dataWithSpaces);
      expect(account.iban).toBe('SA03800000006080101675');
    });

    it('should set first account as default automatically', async () => {
      const dataNotDefault = { ...validBankAccountData, isDefault: false };
      
      const account = await addBankAccount(testGuideId, dataNotDefault);
      expect(account.isDefault).toBe(true);
    });

    it('should throw error for duplicate IBAN', async () => {
      await addBankAccount(testGuideId, validBankAccountData);
      
      await expect(addBankAccount(testGuideId, validBankAccountData)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should throw error when max bank accounts reached', async () => {
      // Add accounts up to limit
      for (let i = 0; i < GUIDE.MAX_BANK_ACCOUNTS; i++) {
        // Generate unique valid IBANs (SA + 2 digits + 18 characters = 22 chars total)
        // Vary the last two digits to create unique IBANs
        const suffix = (10 + i).toString().padStart(2, '0');
        const uniqueIban = `SA0380000000608010${suffix}75`;
        addMockGuideBankAccount({
          id: `bank-${i}`,
          guideId: testGuideId,
          iban: uniqueIban,
          bankName: 'Test Bank',
          accountHolderName: 'Test Holder',
          isDefault: i === 0,
          isVerified: true,
          createdAt: new Date(),
        });
      }

      const newAccount = { ...validBankAccountData, iban: 'SA03800000006080109975' };
      await expect(addBankAccount(testGuideId, newAccount)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should unset other defaults when adding new default account', async () => {
      await addBankAccount(testGuideId, validBankAccountData);
      
      const secondAccount = {
        ...validBankAccountData,
        iban: 'SA03800000006080101676',
        isDefault: true,
      };
      await addBankAccount(testGuideId, secondAccount);

      const accounts = getMockGuideBankAccountsByGuide(testGuideId);
      const defaultAccounts = accounts.filter(a => a.isDefault);
      expect(defaultAccounts.length).toBe(1);
      expect(defaultAccounts[0].iban).toBe('SA03800000006080101676');
    });
  });

  describe('getBankAccounts', () => {
    it('should return all bank accounts for a guide', async () => {
      await addBankAccount(testGuideId, validBankAccountData);
      await addBankAccount(testGuideId, {
        ...validBankAccountData,
        iban: 'SA03800000006080101676',
      });

      const accounts = await getBankAccounts(testGuideId);
      expect(accounts.length).toBe(2);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getBankAccounts('non-existent')).rejects.toThrow(
        BankAccountError
      );
    });

    it('should return empty array when no accounts', async () => {
      const accounts = await getBankAccounts(testGuideId);
      expect(accounts).toEqual([]);
    });
  });

  describe('updateBankAccount', () => {
    let accountId: string;

    beforeEach(async () => {
      const account = await addBankAccount(testGuideId, validBankAccountData);
      accountId = account.id;
    });

    it('should update bank account details', async () => {
      const updated = await updateBankAccount(testGuideId, accountId, {
        bankName: 'SNB Bank',
        accountHolderName: 'Updated Name',
      });

      expect(updated.bankName).toBe('SNB Bank');
      expect(updated.accountHolderName).toBe('Updated Name');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateBankAccount('non-existent', accountId, { bankName: 'New' })
      ).rejects.toThrow(BankAccountError);
    });

    it('should throw error for non-existent account', async () => {
      await expect(
        updateBankAccount(testGuideId, 'non-existent-account', { bankName: 'New' })
      ).rejects.toThrow(BankAccountError);
    });

    it('should throw error when account belongs to different guide', async () => {
      const otherGuideId = 'guide-other-001';
      addMockGuide({
        ...testGuide,
        id: otherGuideId,
        email: 'other@test.com',
      } as any);

      await expect(
        updateBankAccount(otherGuideId, accountId, { bankName: 'New' })
      ).rejects.toThrow(BankAccountError);
    });

    it('should validate new IBAN when updating', async () => {
      await expect(
        updateBankAccount(testGuideId, accountId, { iban: 'INVALID' })
      ).rejects.toThrow(BankAccountError);
    });

    it('should reset verification when IBAN changes', async () => {
      // First verify the account manually
      addMockGuideBankAccount({
        id: 'verified-account',
        guideId: testGuideId,
        iban: 'SA03800000006080101677',
        bankName: 'Test Bank',
        accountHolderName: 'Test',
        isDefault: false,
        isVerified: true,
        createdAt: new Date(),
      });

      const updated = await updateBankAccount(testGuideId, 'verified-account', {
        iban: 'SA03800000006080101678',
      });

      expect(updated.isVerified).toBe(false);
    });

    it('should throw error for duplicate IBAN', async () => {
      await addBankAccount(testGuideId, {
        ...validBankAccountData,
        iban: 'SA03800000006080101676',
      });

      await expect(
        updateBankAccount(testGuideId, accountId, { iban: 'SA03800000006080101676' })
      ).rejects.toThrow(BankAccountError);
    });
  });

  describe('deleteBankAccount', () => {
    let accountId: string;

    beforeEach(async () => {
      const account = await addBankAccount(testGuideId, validBankAccountData);
      accountId = account.id;
    });

    it('should delete a bank account', async () => {
      // Add another account first so we can delete the first one
      await addBankAccount(testGuideId, {
        ...validBankAccountData,
        iban: 'SA03800000006080101676',
      });

      await deleteBankAccount(testGuideId, accountId);

      const accounts = await getBankAccounts(testGuideId);
      expect(accounts.length).toBe(1);
      expect(accounts.find(a => a.id === accountId)).toBeUndefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(deleteBankAccount('non-existent', accountId)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should throw error for non-existent account', async () => {
      await expect(deleteBankAccount(testGuideId, 'non-existent-account')).rejects.toThrow(
        BankAccountError
      );
    });

    it('should throw error when account belongs to different guide', async () => {
      const otherGuideId = 'guide-other-002';
      addMockGuide({
        ...testGuide,
        id: otherGuideId,
        email: 'other2@test.com',
      } as any);

      await expect(deleteBankAccount(otherGuideId, accountId)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should throw error when deleting the only bank account', async () => {
      await expect(deleteBankAccount(testGuideId, accountId)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should set another account as default when deleting default', async () => {
      const secondAccount = await addBankAccount(testGuideId, {
        ...validBankAccountData,
        iban: 'SA03800000006080101676',
        isDefault: false,
      });

      await deleteBankAccount(testGuideId, accountId);

      const accounts = await getBankAccounts(testGuideId);
      expect(accounts[0].isDefault).toBe(true);
    });
  });

  describe('setDefaultBankAccount', () => {
    let account1Id: string;
    let account2Id: string;

    beforeEach(async () => {
      const account1 = await addBankAccount(testGuideId, validBankAccountData);
      account1Id = account1.id;

      const account2 = await addBankAccount(testGuideId, {
        ...validBankAccountData,
        iban: 'SA03800000006080101676',
        isDefault: false,
      });
      account2Id = account2.id;
    });

    it('should set a bank account as default', async () => {
      await setDefaultBankAccount(testGuideId, account2Id);

      const accounts = await getBankAccounts(testGuideId);
      const newDefault = accounts.find(a => a.id === account2Id);
      const oldDefault = accounts.find(a => a.id === account1Id);

      expect(newDefault?.isDefault).toBe(true);
      expect(oldDefault?.isDefault).toBe(false);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(setDefaultBankAccount('non-existent', account2Id)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should throw error for non-existent account', async () => {
      await expect(
        setDefaultBankAccount(testGuideId, 'non-existent-account')
      ).rejects.toThrow(BankAccountError);
    });

    it('should throw error when account belongs to different guide', async () => {
      const otherGuideId = 'guide-other-003';
      addMockGuide({
        ...testGuide,
        id: otherGuideId,
        email: 'other3@test.com',
      } as any);

      await expect(setDefaultBankAccount(otherGuideId, account1Id)).rejects.toThrow(
        BankAccountError
      );
    });

    it('should do nothing when account is already default', async () => {
      // account1Id is already default
      await setDefaultBankAccount(testGuideId, account1Id);

      const accounts = await getBankAccounts(testGuideId);
      const defaultAccounts = accounts.filter(a => a.isDefault);
      expect(defaultAccounts.length).toBe(1);
      expect(defaultAccounts[0].id).toBe(account1Id);
    });
  });
});
