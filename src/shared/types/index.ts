/**
 * Common types used across the application
 */

export type SubscriptionTier = 'basic' | 'pro' | 'enterprise';
export type BillingCycle = 'monthly' | 'yearly';

export interface ApiResponse<T> {
  data: T;
  error?: never;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
  data?: never;
}

