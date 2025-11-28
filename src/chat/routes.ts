import { Router } from 'express';
import { ChatController } from './controllers/ChatController';
import { ChatService } from './services/ChatService';
import { ChatRepository } from './repositories/ChatRepository';
import { UserQuotaRepository } from './repositories/UserQuotaRepository';
import { SubscriptionRepository } from '../subscriptions/repositories/SubscriptionRepository';

/**
 * Initialize chat routes with dependency injection
 */
export const createChatRoutes = (): Router => {
  const router = Router();
  const chatRepository = new ChatRepository();
  const quotaRepository = new UserQuotaRepository();
  const subscriptionRepository = new SubscriptionRepository();
  const chatService = new ChatService(chatRepository, quotaRepository, subscriptionRepository);
  const chatController = new ChatController(chatService);

  router.post('/', (req, res, next) => chatController.handleChatRequest(req, res, next));

  return router;
};

