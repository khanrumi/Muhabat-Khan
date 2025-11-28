import { Router } from 'express';
import { SubscriptionController } from './controllers/SubscriptionController';
import { SubscriptionService } from './services/SubscriptionService';
import { SubscriptionRepository } from './repositories/SubscriptionRepository';

/**
 * Initialize subscription routes with dependency injection
 */
export const createSubscriptionRoutes = (): Router => {
  const router = Router();
  const subscriptionRepository = new SubscriptionRepository();
  const subscriptionService = new SubscriptionService(subscriptionRepository);
  const subscriptionController = new SubscriptionController(subscriptionService);

  router.post('/', (req, res, next) =>
    subscriptionController.createSubscription(req, res, next)
  );
  router.get('/:userId', (req, res, next) =>
    subscriptionController.getUserSubscriptions(req, res, next)
  );
  router.patch('/:id/cancel', (req, res, next) =>
    subscriptionController.cancelSubscription(req, res, next)
  );
  router.post('/process-renewals', (req, res, next) =>
    subscriptionController.processRenewals(req, res, next)
  );

  return router;
};

