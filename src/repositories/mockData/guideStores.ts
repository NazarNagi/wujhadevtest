import { GuideEarnings } from '../../models/GuideEarnings';
import { Transaction, TransactionType, TransactionStatus } from '../../models/Transaction';
import { WithdrawalRequest, WithdrawalStatus } from '../../models/WithdrawalRequest';
import { GuideBankAccount } from '../../models/GuideBankAccount';
import { AvailabilitySchedule, BlockedDate, CustomDateAvailability } from '../../models/AvailabilitySchedule';
import { Currency } from '../../types/enums';

// ================= Guide Earnings =================

/**
 * Mock guide earnings store
 */
export let mockGuideEarnings: GuideEarnings[] = [
  {
    guideId: 'guide-001',
    totalEarnings: 85000,
    pendingEarnings: 3400,
    availableBalance: 12500,
    totalWithdrawn: 69100,
    platformFeePercentage: 15,
    currency: Currency.SAR,
  },
  {
    guideId: 'guide-002',
    totalEarnings: 62000,
    pendingEarnings: 2100,
    availableBalance: 8900,
    totalWithdrawn: 51000,
    platformFeePercentage: 15,
    currency: Currency.SAR,
  },
  {
    guideId: 'guide-003',
    totalEarnings: 45000,
    pendingEarnings: 5000,
    availableBalance: 15000,
    totalWithdrawn: 25000,
    platformFeePercentage: 15,
    currency: Currency.SAR,
  },
  {
    guideId: 'guide-004',
    totalEarnings: 58000,
    pendingEarnings: 1600,
    availableBalance: 9400,
    totalWithdrawn: 47000,
    platformFeePercentage: 15,
    currency: Currency.SAR,
  },
  {
    guideId: 'guide-005',
    totalEarnings: 95000,
    pendingEarnings: 8500,
    availableBalance: 21500,
    totalWithdrawn: 65000,
    platformFeePercentage: 15,
    currency: Currency.SAR,
  },
];

export function getMockGuideEarnings(guideId: string): GuideEarnings | undefined {
  return mockGuideEarnings.find((e) => e.guideId === guideId);
}

export function updateMockGuideEarnings(guideId: string, updates: Partial<GuideEarnings>): GuideEarnings | undefined {
  const index = mockGuideEarnings.findIndex((e) => e.guideId === guideId);
  if (index === -1) return undefined;
  mockGuideEarnings[index] = { ...mockGuideEarnings[index], ...updates };
  return mockGuideEarnings[index];
}

export function addMockGuideEarnings(earnings: GuideEarnings): void {
  mockGuideEarnings.push(earnings);
}

// ================= Transactions =================

/**
 * Mock transactions store
 */
export let mockTransactions: Transaction[] = [
  {
    id: 'txn-001',
    guideId: 'guide-001',
    bookingId: 'booking-001',
    type: TransactionType.EARNING,
    amount: 1445,
    currency: Currency.SAR,
    description: 'Earnings from AlUla Heritage Discovery - 2 persons',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2024-01-10'),
  },
  {
    id: 'txn-002',
    guideId: 'guide-001',
    bookingId: 'booking-001',
    type: TransactionType.PLATFORM_FEE,
    amount: -255,
    currency: Currency.SAR,
    description: 'Platform fee (15%) for booking-001',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2024-01-10'),
  },
  {
    id: 'txn-003',
    guideId: 'guide-002',
    bookingId: 'booking-002',
    type: TransactionType.EARNING,
    amount: 1190,
    currency: Currency.SAR,
    description: 'Earnings from Jeddah Food Safari - 4 persons',
    status: TransactionStatus.PENDING,
    createdAt: new Date('2024-01-12'),
  },
  {
    id: 'txn-004',
    guideId: 'guide-004',
    bookingId: 'booking-003',
    type: TransactionType.EARNING,
    amount: 1700,
    currency: Currency.SAR,
    description: 'Earnings from Family Fun in Riyadh - 5 persons',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2023-12-01'),
  },
  {
    id: 'txn-005',
    guideId: 'guide-001',
    bookingId: 'booking-005',
    type: TransactionType.REFUND_DEDUCTION,
    amount: -722.50,
    currency: Currency.SAR,
    description: 'Refund deduction for cancelled booking-005',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2024-01-08'),
  },
  {
    id: 'txn-006',
    guideId: 'guide-001',
    bookingId: '',
    type: TransactionType.WITHDRAWAL,
    amount: -5000,
    currency: Currency.SAR,
    description: 'Withdrawal to IBAN SA0380000000608010167519',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2024-01-05'),
  },
];

export function getMockTransactions(): Transaction[] {
  return [...mockTransactions];
}

export function getMockTransactionById(id: string): Transaction | undefined {
  return mockTransactions.find((t) => t.id === id);
}

export function getMockTransactionsByGuide(guideId: string): Transaction[] {
  return mockTransactions.filter((t) => t.guideId === guideId);
}

export function addMockTransaction(transaction: Transaction): void {
  mockTransactions.push(transaction);
}

export function updateMockTransaction(id: string, updates: Partial<Transaction>): Transaction | undefined {
  const index = mockTransactions.findIndex((t) => t.id === id);
  if (index === -1) return undefined;
  mockTransactions[index] = { ...mockTransactions[index], ...updates };
  return mockTransactions[index];
}

// ================= Withdrawal Requests =================

/**
 * Mock withdrawal requests store
 */
export let mockWithdrawalRequests: WithdrawalRequest[] = [
  {
    id: 'wd-001',
    guideId: 'guide-001',
    amount: 5000,
    currency: Currency.SAR,
    iban: 'SA0380000000608010167519',
    bankName: 'Al Rajhi Bank',
    accountHolderName: 'Ahmed Al-Mutairi',
    status: WithdrawalStatus.COMPLETED,
    requestedAt: new Date('2024-01-05'),
    processedAt: new Date('2024-01-08'),
    transactionReference: 'BANK-REF-001',
  },
  {
    id: 'wd-002',
    guideId: 'guide-002',
    amount: 3000,
    currency: Currency.SAR,
    iban: 'SA0380000000608010167520',
    bankName: 'SNB Bank',
    accountHolderName: 'Fatima Hassan',
    status: WithdrawalStatus.PROCESSING,
    requestedAt: new Date('2024-01-15'),
  },
  {
    id: 'wd-003',
    guideId: 'guide-003',
    amount: 2000,
    currency: Currency.SAR,
    iban: 'SA0380000000608010167521',
    bankName: 'Riyad Bank',
    accountHolderName: 'Khalid Abdullah',
    status: WithdrawalStatus.PENDING,
    requestedAt: new Date('2024-01-18'),
  },
];

export function getMockWithdrawalRequests(): WithdrawalRequest[] {
  return [...mockWithdrawalRequests];
}

export function getMockWithdrawalRequestById(id: string): WithdrawalRequest | undefined {
  return mockWithdrawalRequests.find((w) => w.id === id);
}

export function getMockWithdrawalRequestsByGuide(guideId: string): WithdrawalRequest[] {
  return mockWithdrawalRequests.filter((w) => w.guideId === guideId);
}

export function addMockWithdrawalRequest(request: WithdrawalRequest): void {
  mockWithdrawalRequests.push(request);
}

export function updateMockWithdrawalRequest(id: string, updates: Partial<WithdrawalRequest>): WithdrawalRequest | undefined {
  const index = mockWithdrawalRequests.findIndex((w) => w.id === id);
  if (index === -1) return undefined;
  mockWithdrawalRequests[index] = { ...mockWithdrawalRequests[index], ...updates };
  return mockWithdrawalRequests[index];
}

// ================= Bank Accounts =================

/**
 * Mock bank accounts store
 */
export let mockGuideBankAccounts: GuideBankAccount[] = [
  {
    id: 'bank-001',
    guideId: 'guide-001',
    iban: 'SA0380000000608010167519',
    bankName: 'Al Rajhi Bank',
    accountHolderName: 'Ahmed Al-Mutairi',
    isDefault: true,
    isVerified: true,
    createdAt: new Date('2020-01-20'),
  },
  {
    id: 'bank-002',
    guideId: 'guide-002',
    iban: 'SA0380000000608010167520',
    bankName: 'SNB Bank',
    accountHolderName: 'Fatima Hassan',
    isDefault: true,
    isVerified: true,
    createdAt: new Date('2019-06-25'),
  },
  {
    id: 'bank-003',
    guideId: 'guide-003',
    iban: 'SA0380000000608010167521',
    bankName: 'Riyad Bank',
    accountHolderName: 'Khalid Abdullah',
    isDefault: true,
    isVerified: true,
    createdAt: new Date('2021-03-15'),
  },
  {
    id: 'bank-004',
    guideId: 'guide-004',
    iban: 'SA0380000000608010167522',
    bankName: 'Alinma Bank',
    accountHolderName: 'Sarah Al-Khalil',
    isDefault: true,
    isVerified: true,
    createdAt: new Date('2020-08-10'),
  },
  {
    id: 'bank-005',
    guideId: 'guide-005',
    iban: 'SA0380000000608010167523',
    bankName: 'SABB Bank',
    accountHolderName: 'Omar Farhan',
    isDefault: true,
    isVerified: true,
    createdAt: new Date('2022-01-20'),
  },
];

export function getMockGuideBankAccounts(): GuideBankAccount[] {
  return [...mockGuideBankAccounts];
}

export function getMockGuideBankAccountById(id: string): GuideBankAccount | undefined {
  return mockGuideBankAccounts.find((b) => b.id === id);
}

export function getMockGuideBankAccountsByGuide(guideId: string): GuideBankAccount[] {
  return mockGuideBankAccounts.filter((b) => b.guideId === guideId);
}

export function addMockGuideBankAccount(account: GuideBankAccount): void {
  mockGuideBankAccounts.push(account);
}

export function updateMockGuideBankAccount(id: string, updates: Partial<GuideBankAccount>): GuideBankAccount | undefined {
  const index = mockGuideBankAccounts.findIndex((b) => b.id === id);
  if (index === -1) return undefined;
  mockGuideBankAccounts[index] = { ...mockGuideBankAccounts[index], ...updates };
  return mockGuideBankAccounts[index];
}

export function deleteMockGuideBankAccount(id: string): boolean {
  const index = mockGuideBankAccounts.findIndex((b) => b.id === id);
  if (index === -1) return false;
  mockGuideBankAccounts.splice(index, 1);
  return true;
}

// ================= Availability Schedules =================

const defaultWeeklySchedule = {
  sunday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
  monday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
  tuesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
  wednesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
  thursday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
  friday: { isAvailable: false, slots: [] },
  saturday: { isAvailable: true, slots: [{ startTime: '10:00', endTime: '16:00' }] },
};

/**
 * Mock availability schedules store
 */
export let mockAvailabilitySchedules: AvailabilitySchedule[] = [
  {
    guideId: 'guide-001',
    weeklySchedule: defaultWeeklySchedule,
    blockedDates: [
      { date: new Date('2024-03-15'), reason: 'Personal day' },
      { date: new Date('2024-03-20'), reason: 'Training' },
    ],
    customAvailability: [
      {
        date: new Date('2024-03-10'),
        slots: [{ startTime: '10:00', endTime: '14:00' }],
      },
    ],
  },
  {
    guideId: 'guide-002',
    weeklySchedule: defaultWeeklySchedule,
    blockedDates: [
      { date: new Date('2024-03-25'), reason: 'Family event' },
    ],
    customAvailability: [],
  },
  {
    guideId: 'guide-003',
    weeklySchedule: {
      ...defaultWeeklySchedule,
      saturday: { isAvailable: false, slots: [] },
    },
    blockedDates: [],
    customAvailability: [],
  },
  {
    guideId: 'guide-004',
    weeklySchedule: defaultWeeklySchedule,
    blockedDates: [],
    customAvailability: [],
  },
  {
    guideId: 'guide-005',
    weeklySchedule: {
      ...defaultWeeklySchedule,
      sunday: { isAvailable: true, slots: [{ startTime: '10:00', endTime: '20:00' }] },
    },
    blockedDates: [
      { date: new Date('2024-04-01'), reason: 'Holiday' },
    ],
    customAvailability: [],
  },
];

export function getMockAvailabilitySchedule(guideId: string): AvailabilitySchedule | undefined {
  return mockAvailabilitySchedules.find((a) => a.guideId === guideId);
}

export function updateMockAvailabilitySchedule(guideId: string, updates: Partial<AvailabilitySchedule>): AvailabilitySchedule | undefined {
  const index = mockAvailabilitySchedules.findIndex((a) => a.guideId === guideId);
  if (index === -1) return undefined;
  mockAvailabilitySchedules[index] = { ...mockAvailabilitySchedules[index], ...updates };
  return mockAvailabilitySchedules[index];
}

export function addMockAvailabilitySchedule(schedule: AvailabilitySchedule): void {
  mockAvailabilitySchedules.push(schedule);
}

// ================= Individual Reset Functions (for testing) =================

export function resetMockGuideEarnings(): void {
  mockGuideEarnings = [];
}

export function resetMockAvailabilitySchedules(): void {
  mockAvailabilitySchedules = [];
}

export function resetMockTransactions(): void {
  mockTransactions = [];
}

export function resetMockWithdrawalRequests(): void {
  mockWithdrawalRequests = [];
}

export function resetMockGuideBankAccounts(): void {
  mockGuideBankAccounts = [];
}

// ================= Reset Functions =================

export function resetMockGuideStores(): void {
  mockGuideEarnings = [
    {
      guideId: 'guide-001',
      totalEarnings: 85000,
      pendingEarnings: 3400,
      availableBalance: 12500,
      totalWithdrawn: 69100,
      platformFeePercentage: 15,
      currency: Currency.SAR,
    },
  ];
  mockTransactions = [];
  mockWithdrawalRequests = [];
  mockGuideBankAccounts = [
    {
      id: 'bank-001',
      guideId: 'guide-001',
      iban: 'SA0380000000608010167519',
      bankName: 'Al Rajhi Bank',
      accountHolderName: 'Ahmed Al-Mutairi',
      isDefault: true,
      isVerified: true,
      createdAt: new Date('2020-01-20'),
    },
  ];
  mockAvailabilitySchedules = [
    {
      guideId: 'guide-001',
      weeklySchedule: defaultWeeklySchedule,
      blockedDates: [],
      customAvailability: [],
    },
  ];
}
