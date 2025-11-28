import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ChatService } from '../services/ChatService';
import { ChatRequest } from '../domain/valueObjects/ChatRequest';
import { InvalidRequestError, AppError } from '../../shared/errors';
import { logger } from '../../config/logger';

/**
 * Request validation schema for chat endpoint
 */
const chatRequestSchema = z.object({
  userId: z.string().min(1, 'UserId is required'),
  question: z.string().min(1, 'Question is required'),
});

/**
 * Controller for handling chat HTTP requests
 */
export class ChatController {
  constructor(private chatService: ChatService) {}

  /**
   * Handle POST /api/chat
   */
  async handleChatRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request
      const validationResult = chatRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        throw new InvalidRequestError(
          validationResult.error.errors.map((e) => e.message).join(', ')
        );
      }

      const { userId, question } = validationResult.data;

      // Create domain value object
      const chatRequest = new ChatRequest(userId, question);

      // Process chat request
      const response = await this.chatService.processChatRequest(chatRequest);

      // Return success response
      res.status(200).json({
        data: {
          answer: response.answer,
          tokens: response.tokens,
          remainingQuota: response.remainingQuota,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

