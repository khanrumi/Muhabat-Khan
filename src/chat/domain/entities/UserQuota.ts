import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

/**
 * User quota entity tracking free tier usage and reset dates
 */
@Entity('user_quotas')
export class UserQuota {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255, unique: true, name: 'user_id' })
  userId!: string;

  @Column({ type: 'integer', default: 0, name: 'free_messages_used' })
  freeMessagesUsed!: number;

  @Column({ type: 'date', nullable: true, name: 'last_reset_date' })
  lastResetDate!: Date | null;

  /**
   * Check if quota should be reset (on 1st of each month in UTC)
   * Resets when month/year changes (effectively on 1st of new month)
   */
  shouldReset(): boolean {
    if (!this.lastResetDate) {
      return true;
    }

    const now = new Date();
    const lastReset = new Date(this.lastResetDate);
    
    // Check if we're in a different month/year (UTC)
    const currentMonth = now.getUTCMonth();
    const currentYear = now.getUTCFullYear();
    const lastMonth = lastReset.getUTCMonth();
    const lastYear = lastReset.getUTCFullYear();

    // Reset when month/year changes (auto-resets on 1st of new month)
    return currentYear > lastYear || (currentYear === lastYear && currentMonth > lastMonth);
  }

  /**
   * Reset quota for new month
   */
  reset(): void {
    this.freeMessagesUsed = 0;
    this.lastResetDate = new Date();
  }

  /**
   * Check if free quota is available
   */
  hasFreeQuota(): boolean {
    return this.freeMessagesUsed < 3;
  }

  /**
   * Increment free messages used
   */
  incrementFreeUsage(): void {
    this.freeMessagesUsed += 1;
  }
}

