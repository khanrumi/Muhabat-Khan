import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SubscriptionTier, BillingCycle } from '../../../shared/types';

/**
 * Subscription bundle entity representing user subscription plans
 */
@Entity('subscription_bundles')
export class SubscriptionBundle {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255, name: 'user_id' })
  userId!: string;

  @Column({ type: 'enum', enum: ['basic', 'pro', 'enterprise'] })
  tier!: SubscriptionTier;

  @Column({ type: 'integer', name: 'max_messages' })
  maxMessages!: number;

  @Column({ type: 'integer', default: 0, name: 'used_messages' })
  usedMessages!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ type: 'enum', enum: ['monthly', 'yearly'], name: 'billing_cycle' })
  billingCycle!: BillingCycle;

  @Column({ type: 'boolean', default: true, name: 'auto_renew' })
  autoRenew!: boolean;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @Column({ type: 'timestamp', name: 'start_date' })
  startDate!: Date;

  @Column({ type: 'timestamp', name: 'end_date' })
  endDate!: Date;

  @Column({ type: 'timestamp', name: 'renewal_date' })
  renewalDate!: Date;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', name: 'updated_at' })
  updatedAt!: Date;

  /**
   * Check if subscription has available quota
   */
  hasAvailableQuota(): boolean {
    if (this.tier === 'enterprise') {
      return true; // Unlimited
    }
    return this.usedMessages < this.maxMessages;
  }

  /**
   * Get remaining quota
   */
  getRemainingQuota(): number {
    if (this.tier === 'enterprise') {
      return 999999; // Unlimited
    }
    return Math.max(0, this.maxMessages - this.usedMessages);
  }

  /**
   * Check if subscription needs renewal
   */
  needsRenewal(): boolean {
    const now = new Date();
    return this.renewalDate <= now && this.isActive;
  }

  /**
   * Use one message from quota
   */
  useMessage(): void {
    if (this.tier !== 'enterprise') {
      this.usedMessages += 1;
    }
  }

  /**
   * Renew subscription (reset usage and extend dates)
   */
  renew(monthsToAdd: number): void {
    this.usedMessages = 0;
    const now = new Date();
    this.startDate = now;
    this.endDate = new Date(now);
    this.endDate.setMonth(this.endDate.getMonth() + monthsToAdd);
    this.renewalDate = new Date(this.endDate);
    this.isActive = true;
  }

  /**
   * Cancel subscription (disable auto-renew)
   */
  cancel(): void {
    this.autoRenew = false;
  }
}

