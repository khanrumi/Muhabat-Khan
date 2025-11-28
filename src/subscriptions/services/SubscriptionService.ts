import { SubscriptionBundle } from '../domain/entities/SubscriptionBundle';
import { CreateSubscriptionRequest } from '../domain/valueObjects/CreateSubscriptionRequest';
import { ISubscriptionRepository } from '../domain/interfaces/ISubscriptionRepository';
import { SubscriptionNotFoundError, PaymentFailedError } from '../../shared/errors';
import { SubscriptionTier, BillingCycle } from '../../shared/types';
import { logger } from '../../config/logger';

/**
 * Pricing configuration for subscription tiers
 */
const PRICING: Record<SubscriptionTier, { monthly: number; yearly: number }> = {
  basic: { monthly: 9.99, yearly: 99 },
  pro: { monthly: 29.99, yearly: 299 },
  enterprise: { monthly: 99.99, yearly: 999 },
};

/**
 * Message limits for subscription tiers
 */
const MESSAGE_LIMITS: Record<SubscriptionTier, number> = {
  basic: 10,
  pro: 100,
  enterprise: 999999, // Unlimited
};

/**
 * Service for handling subscription operations
 */
export class SubscriptionService {
  constructor(private subscriptionRepository: ISubscriptionRepository) {}

  /**
   * Create a new subscription bundle
   */
  async createSubscription(request: CreateSubscriptionRequest): Promise<SubscriptionBundle> {
    const now = new Date();
    const monthsToAdd = request.billingCycle === 'monthly' ? 1 : 12;

    const bundle = new SubscriptionBundle();
    bundle.userId = request.userId;
    bundle.tier = request.tier;
    bundle.maxMessages = MESSAGE_LIMITS[request.tier];
    bundle.usedMessages = 0;
    bundle.price = PRICING[request.tier][request.billingCycle];
    bundle.billingCycle = request.billingCycle;
    bundle.autoRenew = request.autoRenew;
    bundle.isActive = true;
    bundle.startDate = now;
    bundle.endDate = new Date(now);
    bundle.endDate.setMonth(bundle.endDate.getMonth() + monthsToAdd);
    bundle.renewalDate = new Date(bundle.endDate);

    const saved = await this.subscriptionRepository.save(bundle);
    logger.info(`Subscription created: ${saved.id} for user ${request.userId}`);
    return saved;
  }

  /**
   * Get all subscriptions for a user
   */
  async getUserSubscriptions(userId: string): Promise<SubscriptionBundle[]> {
    return await this.subscriptionRepository.findByUserId(userId);
  }

  /**
   * Cancel a subscription (disable auto-renew)
   */
  async cancelSubscription(id: string): Promise<SubscriptionBundle> {
    const bundle = await this.subscriptionRepository.findById(id);
    if (!bundle) {
      throw new SubscriptionNotFoundError();
    }

    bundle.cancel();
    const updated = await this.subscriptionRepository.update(bundle);
    logger.info(`Subscription cancelled: ${id}`);
    return updated;
  }

  /**
   * Process subscription renewals (simulated cron job)
   */
  async processRenewals(): Promise<{ renewed: number; failed: number }> {
    const bundlesNeedingRenewal = await this.subscriptionRepository.findAllNeedingRenewal();
    let renewed = 0;
    let failed = 0;

    for (const bundle of bundlesNeedingRenewal) {
      try {
        // Simulate payment with 20% failure rate
        const paymentSuccess = Math.random() > 0.2;

        if (!paymentSuccess) {
          bundle.isActive = false;
          await this.subscriptionRepository.update(bundle);
          logger.warn(`Payment failed for subscription ${bundle.id}, deactivating`);
          failed++;
          continue;
        }

        // Renew subscription
        const monthsToAdd = bundle.billingCycle === 'monthly' ? 1 : 12;
        bundle.renew(monthsToAdd);
        await this.subscriptionRepository.update(bundle);
        logger.info(`Subscription renewed: ${bundle.id}`);
        renewed++;
      } catch (error) {
        logger.error(`Error renewing subscription ${bundle.id}:`, error);
        failed++;
      }
    }

    return { renewed, failed };
  }
}

