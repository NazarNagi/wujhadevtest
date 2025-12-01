/**
 * Guide Bank Account entity - stores guide's bank account details for withdrawals
 */
export interface GuideBankAccount {
  /** Unique identifier */
  id: string;
  /** Guide's unique identifier */
  guideId: string;
  /** IBAN */
  iban: string;
  /** Bank name */
  bankName: string;
  /** Account holder name */
  accountHolderName: string;
  /** Whether this is the default account for withdrawals */
  isDefault: boolean;
  /** Whether the account has been verified */
  isVerified: boolean;
  /** Timestamp when account was added */
  createdAt: Date;
}
