import { SubscriptionTier, BillingCycle } from '../../../shared/types';

/**
 * Value object representing a subscription creation request
 */
export class CreateSubscriptionRequest {
  constructor(
    public readonly userId: string,
    public readonly tier: SubscriptionTier,
    public readonly billingCycle: BillingCycle,
    public readonly autoRenew: boolean
  ) {
    if (!userId || userId.trim().length === 0) {
      throw new Error('UserId is required');
    }
    if (!['basic', 'pro', 'enterprise'].includes(tier)) {
      throw new Error('Invalid tier');
    }
    if (!['monthly', 'yearly'].includes(billingCycle)) {
      throw new Error('Invalid billing cycle');
    }
  }
}

