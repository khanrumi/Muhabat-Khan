import { AppError } from './AppError';

/**
 * Error thrown when user has exceeded their available quota
 */
export class QuotaExceededError extends AppError {
  constructor(message = 'No available quota') {
    super(message, 'QUOTA_EXCEEDED', 403);
  }
}

