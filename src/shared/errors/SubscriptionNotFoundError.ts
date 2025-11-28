import { AppError } from './AppError';

/**
 * Error thrown when subscription is not found
 */
export class SubscriptionNotFoundError extends AppError {
  constructor(message = 'Subscription not found') {
    super(message, 'SUBSCRIPTION_NOT_FOUND', 404);
  }
}

