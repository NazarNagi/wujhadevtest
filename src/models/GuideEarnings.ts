import { Currency } from '../types/enums';

/**
 * Guide Earnings entity - tracks guide's financial summary
 */
export interface GuideEarnings {
  /** Guide's unique identifier */
  guideId: string;
  /** Total lifetime earnings */
  totalEarnings: number;
  /** Earnings not yet available for withdrawal (in hold period) */
  pendingEarnings: number;
  /** Balance available for withdrawal */
  availableBalance: number;
  /** Total amount withdrawn */
  totalWithdrawn: number;
  /** Platform fee percentage (typically 15%) */
  platformFeePercentage: number;
  /** Currency for earnings */
  currency: Currency;
}
