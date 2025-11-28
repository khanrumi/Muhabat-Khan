import { SubscriptionBundle } from '../entities/SubscriptionBundle';

/**
 * Repository interface for subscription operations
 */
export interface ISubscriptionRepository {
  save(bundle: SubscriptionBundle): Promise<SubscriptionBundle>;
  findById(id: string): Promise<SubscriptionBundle | null>;
  findByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findActiveByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findAllNeedingRenewal(): Promise<SubscriptionBundle[]>;
  update(bundle: SubscriptionBundle): Promise<SubscriptionBundle>;
}

