import { ChatRequest } from '../domain/valueObjects/ChatRequest';
import { ChatResponse } from '../domain/valueObjects/ChatResponse';
import { ChatMessage } from '../domain/entities/ChatMessage';
import { IChatRepository } from '../domain/interfaces/IChatRepository';
import { IUserQuotaRepository } from '../domain/interfaces/IUserQuotaRepository';
import { ISubscriptionRepository } from '../../subscriptions/domain/interfaces/ISubscriptionRepository';
import { SubscriptionBundle } from '../../subscriptions/domain/entities/SubscriptionBundle';
import { QuotaExceededError } from '../../shared/errors';
import { logger } from '../../config/logger';

/**
 * Service for handling chat operations and quota management
 */
export class ChatService {
  constructor(
    private chatRepository: IChatRepository,
    private quotaRepository: IUserQuotaRepository,
    private subscriptionRepository: ISubscriptionRepository
  ) {}

  /**
   * Process a chat request with quota checking and message storage
   */
  async processChatRequest(request: ChatRequest): Promise<ChatResponse> {
    // Check and reset quota if needed
    let quota = await this.quotaRepository.findByUserId(request.userId);
    if (!quota) {
      quota = await this.quotaRepository.create(request.userId);
    } else if (quota.shouldReset()) {
      quota.reset();
      await this.quotaRepository.save(quota);
    }

    // Check free quota first
    const usingFreeQuota = quota.hasFreeQuota();

    // If no free quota, check subscription bundles
    let selectedBundle: SubscriptionBundle | null = null;
    if (!usingFreeQuota) {
      const activeBundles = await this.subscriptionRepository.findActiveByUserId(
        request.userId
      );

      if (activeBundles.length > 0) {
        // Find bundle with latest remaining quota (most messages left)
        selectedBundle = activeBundles.reduce((prev, current) => {
          const prevRemaining = prev.getRemainingQuota();
          const currentRemaining = current.getRemainingQuota();
          return currentRemaining > prevRemaining ? current : prev;
        });

        if (!selectedBundle.hasAvailableQuota()) {
          selectedBundle = null;
        }
      }
    }

    if (!usingFreeQuota && !selectedBundle) {
      throw new QuotaExceededError();
    }

    // Simulate OpenAI API call with delay
    const delay = Math.random() * 2000 + 1000; // 1-3 seconds
    await new Promise((resolve) => setTimeout(resolve, delay));

    // Generate mock response
    const mockAnswer = `This is a mock AI response to: "${request.question}". The AI has processed your request and generated this response.`;
    const tokens = Math.floor(Math.random() * 450) + 50; // 50-500 tokens

    // Save message first
    const message = new ChatMessage();
    message.userId = request.userId;
    message.question = request.question;
    message.answer = mockAnswer;
    message.tokens = tokens;
    await this.chatRepository.save(message);

    // Update quota and calculate remaining
    let remainingQuota = 0;
    if (usingFreeQuota) {
      quota.incrementFreeUsage();
      await this.quotaRepository.save(quota);
      remainingQuota = 3 - quota.freeMessagesUsed;
    } else if (selectedBundle) {
      selectedBundle.useMessage();
      await this.subscriptionRepository.update(selectedBundle);
      remainingQuota = selectedBundle.getRemainingQuota();
    }

    logger.info(`Chat request processed for user ${request.userId}, tokens: ${tokens}`);

    return new ChatResponse(mockAnswer, tokens, remainingQuota);
  }
}

