import { SubscriptionBundle } from '../../../subscriptions/domain/entities/SubscriptionBundle';

/**
 * Repository interface for subscription operations (used by chat service)
 */
export interface ISubscriptionRepository {
  findActiveByUserId(userId: string): Promise<SubscriptionBundle[]>;
  update(bundle: SubscriptionBundle): Promise<SubscriptionBundle>;
}

