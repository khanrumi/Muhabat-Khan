import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { SubscriptionBundle } from '../domain/entities/SubscriptionBundle';
import { ISubscriptionRepository } from '../domain/interfaces/ISubscriptionRepository';

/**
 * Repository implementation for subscription operations
 */
export class SubscriptionRepository implements ISubscriptionRepository {
  private repository: Repository<SubscriptionBundle>;

  constructor() {
    this.repository = AppDataSource.getRepository(SubscriptionBundle);
  }

  async save(bundle: SubscriptionBundle): Promise<SubscriptionBundle> {
    return await this.repository.save(bundle);
  }

  async findById(id: string): Promise<SubscriptionBundle | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<SubscriptionBundle[]> {
    return await this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByUserId(userId: string): Promise<SubscriptionBundle[]> {
    return await this.repository.find({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findAllNeedingRenewal(): Promise<SubscriptionBundle[]> {
    const now = new Date();
    return await this.repository
      .createQueryBuilder('subscription')
      .where('subscription.renewalDate <= :now', { now })
      .andWhere('subscription.isActive = :isActive', { isActive: true })
      .andWhere('subscription.autoRenew = :autoRenew', { autoRenew: true })
      .getMany();
  }

  async update(bundle: SubscriptionBundle): Promise<SubscriptionBundle> {
    return await this.repository.save(bundle);
  }
}

