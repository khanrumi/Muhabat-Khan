import { UserQuota } from '../entities/UserQuota';

/**
 * Repository interface for user quota operations
 */
export interface IUserQuotaRepository {
  findByUserId(userId: string): Promise<UserQuota | null>;
  save(quota: UserQuota): Promise<UserQuota>;
  create(userId: string): Promise<UserQuota>;
}

