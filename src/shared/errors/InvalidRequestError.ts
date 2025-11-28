import { AppError } from './AppError';

/**
 * Error thrown when request validation fails
 */
export class InvalidRequestError extends AppError {
  constructor(message = 'Invalid request') {
    super(message, 'INVALID_REQUEST', 400);
  }
}

