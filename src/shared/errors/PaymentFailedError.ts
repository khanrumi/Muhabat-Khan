import { AppError } from './AppError';

/**
 * Error thrown when payment processing fails
 */
export class PaymentFailedError extends AppError {
  constructor(message = 'Payment processing failed') {
    super(message, 'PAYMENT_FAILED', 402);
  }
}

