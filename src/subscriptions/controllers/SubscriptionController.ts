import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { SubscriptionService } from '../services/SubscriptionService';
import { CreateSubscriptionRequest } from '../domain/valueObjects/CreateSubscriptionRequest';
import { InvalidRequestError, AppError } from '../../shared/errors';
import { logger } from '../../config/logger';

/**
 * Request validation schemas
 */
const createSubscriptionSchema = z.object({
  userId: z.string().min(1, 'UserId is required'),
  tier: z.enum(['basic', 'pro', 'enterprise'], {
    errorMap: () => ({ message: 'Tier must be basic, pro, or enterprise' }),
  }),
  billingCycle: z.enum(['monthly', 'yearly'], {
    errorMap: () => ({ message: 'Billing cycle must be monthly or yearly' }),
  }),
  autoRenew: z.boolean(),
});

/**
 * Controller for handling subscription HTTP requests
 */
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  /**
   * Handle POST /api/subscriptions
   */
  async createSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validationResult = createSubscriptionSchema.safeParse(req.body);
      if (!validationResult.success) {
        throw new InvalidRequestError(
          validationResult.error.errors.map((e) => e.message).join(', ')
        );
      }

      const { userId, tier, billingCycle, autoRenew } = validationResult.data;
      const request = new CreateSubscriptionRequest(userId, tier, billingCycle, autoRenew);
      const subscription = await this.subscriptionService.createSubscription(request);

      res.status(201).json({
        data: {
          id: subscription.id,
          userId: subscription.userId,
          tier: subscription.tier,
          maxMessages: subscription.maxMessages,
          price: subscription.price,
          billingCycle: subscription.billingCycle,
          autoRenew: subscription.autoRenew,
          isActive: subscription.isActive,
          startDate: subscription.startDate,
          endDate: subscription.endDate,
          renewalDate: subscription.renewalDate,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle GET /api/subscriptions/:userId
   */
  async getUserSubscriptions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      if (!userId) {
        throw new InvalidRequestError('UserId is required');
      }

      const subscriptions = await this.subscriptionService.getUserSubscriptions(userId);

      res.status(200).json({
        data: subscriptions.map((sub) => ({
          id: sub.id,
          userId: sub.userId,
          tier: sub.tier,
          maxMessages: sub.maxMessages,
          usedMessages: sub.usedMessages,
          price: sub.price,
          billingCycle: sub.billingCycle,
          autoRenew: sub.autoRenew,
          isActive: sub.isActive,
          startDate: sub.startDate,
          endDate: sub.endDate,
          renewalDate: sub.renewalDate,
          createdAt: sub.createdAt,
          updatedAt: sub.updatedAt,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle PATCH /api/subscriptions/:id/cancel
   */
  async cancelSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        throw new InvalidRequestError('Subscription ID is required');
      }

      const subscription = await this.subscriptionService.cancelSubscription(id);

      res.status(200).json({
        data: {
          id: subscription.id,
          autoRenew: subscription.autoRenew,
          isActive: subscription.isActive,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle POST /api/subscriptions/process-renewals
   */
  async processRenewals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await this.subscriptionService.processRenewals();

      res.status(200).json({
        data: {
          renewed: result.renewed,
          failed: result.failed,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

