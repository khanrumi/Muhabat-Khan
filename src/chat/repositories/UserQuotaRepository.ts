import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { UserQuota } from '../domain/entities/UserQuota';
import { IUserQuotaRepository } from '../domain/interfaces/IUserQuotaRepository';

/**
 * Repository implementation for user quota operations
 */
export class UserQuotaRepository implements IUserQuotaRepository {
  private repository: Repository<UserQuota>;

  constructor() {
    this.repository = AppDataSource.getRepository(UserQuota);
  }

  async findByUserId(userId: string): Promise<UserQuota | null> {
    return await this.repository.findOne({ where: { userId } });
  }

  async save(quota: UserQuota): Promise<UserQuota> {
    return await this.repository.save(quota);
  }

  async create(userId: string): Promise<UserQuota> {
    const quota = new UserQuota();
    quota.userId = userId;
    quota.freeMessagesUsed = 0;
    quota.lastResetDate = new Date();
    return await this.repository.save(quota);
  }
}

