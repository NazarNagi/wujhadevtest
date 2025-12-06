import { Currency } from '../../types/enums';
import { generateId } from '../../utils/generators';

/**
 * Withdrawal status types
 */
export type WithdrawalStatus = 'PENDING' | 'APPROVED' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';

/**
 * Withdrawal request model
 */
export interface WithdrawalRequest {
    id: string;
    guideId: string;
    amount: number;
    currency: Currency;
    status: WithdrawalStatus;
    bankAccountId: string;
    accountHolderName: string;
    iban: string;
    bankName?: string;
    requestedAt: Date;
    processedAt?: Date;
    processedBy?: string;
    completedAt?: Date;
    rejectionReason?: string;
    transactionRef?: string;
    notes?: string;
}

/**
 * Sample withdrawal requests for testing admin functionality
 */
export let mockWithdrawals: WithdrawalRequest[] = [
    // Pending withdrawal for admin approval testing
    {
        id: 'withdrawal-001',
        guideId: 'guide-001',
        amount: 5000,
        currency: Currency.SAR,
        status: 'PENDING',
        bankAccountId: 'bank-001',
        accountHolderName: 'Ahmed Al-Mutairi',
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        requestedAt: new Date('2024-01-20'),
    },
    // Another pending withdrawal
    {
        id: 'withdrawal-002',
        guideId: 'guide-002',
        amount: 3500,
        currency: Currency.SAR,
        status: 'PENDING',
        bankAccountId: 'bank-002',
        accountHolderName: 'Fatima Hassan',
        iban: 'SA0380000000608010167520',
        bankName: 'Saudi National Bank',
        requestedAt: new Date('2024-01-22'),
    },
    // Approved withdrawal
    {
        id: 'withdrawal-003',
        guideId: 'guide-003',
        amount: 2000,
        currency: Currency.SAR,
        status: 'APPROVED',
        bankAccountId: 'bank-003',
        accountHolderName: 'Khalid Abdullah',
        iban: 'SA0380000000608010167521',
        bankName: 'Al Rajhi Bank',
        requestedAt: new Date('2024-01-15'),
        processedAt: new Date('2024-01-16'),
        processedBy: 'admin-001',
    },
    // Completed withdrawal
    {
        id: 'withdrawal-004',
        guideId: 'guide-001',
        amount: 8000,
        currency: Currency.SAR,
        status: 'COMPLETED',
        bankAccountId: 'bank-001',
        accountHolderName: 'Ahmed Al-Mutairi',
        iban: 'SA0380000000608010167519',
        bankName: 'Al Rajhi Bank',
        requestedAt: new Date('2024-01-05'),
        processedAt: new Date('2024-01-06'),
        processedBy: 'admin-001',
        completedAt: new Date('2024-01-07'),
        transactionRef: 'TXN-WD-20240107-001',
    },
    // Rejected withdrawal
    {
        id: 'withdrawal-005',
        guideId: 'guide-004',
        amount: 1500,
        currency: Currency.SAR,
        status: 'REJECTED',
        bankAccountId: 'bank-004',
        accountHolderName: 'Sarah Al-Khalil',
        iban: 'SA0380000000608010167522',
        bankName: 'Riyad Bank',
        requestedAt: new Date('2024-01-10'),
        processedAt: new Date('2024-01-11'),
        processedBy: 'admin-001',
        rejectionReason: 'Invalid IBAN format. Please update your bank account details.',
    },
];

/**
 * Get all withdrawals
 */
export function getMockWithdrawals(): WithdrawalRequest[] {
    return [...mockWithdrawals];
}

/**
 * Get withdrawal by ID
 */
export function getMockWithdrawalById(id: string): WithdrawalRequest | undefined {
    return mockWithdrawals.find(w => w.id === id);
}

/**
 * Get withdrawals by guide
 */
export function getMockWithdrawalsByGuide(guideId: string): WithdrawalRequest[] {
    return mockWithdrawals.filter(w => w.guideId === guideId);
}

/**
 * Get pending withdrawals
 */
export function getMockPendingWithdrawals(): WithdrawalRequest[] {
    return mockWithdrawals.filter(w => w.status === 'PENDING');
}

/**
 * Get withdrawals by status
 */
export function getMockWithdrawalsByStatus(status: WithdrawalStatus): WithdrawalRequest[] {
    return mockWithdrawals.filter(w => w.status === status);
}

/**
 * Add a new withdrawal
 */
export function addMockWithdrawal(withdrawal: WithdrawalRequest): void {
    mockWithdrawals.push(withdrawal);
}

/**
 * Update a withdrawal
 */
export function updateMockWithdrawal(
    id: string,
    updates: Partial<WithdrawalRequest>
): WithdrawalRequest | undefined {
    const index = mockWithdrawals.findIndex(w => w.id === id);
    if (index === -1) return undefined;
    mockWithdrawals[index] = { ...mockWithdrawals[index], ...updates };
    return mockWithdrawals[index];
}

/**
 * Reset mock withdrawals (for testing)
 */
export function resetMockWithdrawals(): void {
    mockWithdrawals = [];
}
