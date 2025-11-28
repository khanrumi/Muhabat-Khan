import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { ChatMessage } from '../domain/entities/ChatMessage';
import { IChatRepository } from '../domain/interfaces/IChatRepository';

/**
 * Repository implementation for chat message operations
 */
export class ChatRepository implements IChatRepository {
  private repository: Repository<ChatMessage>;

  constructor() {
    this.repository = AppDataSource.getRepository(ChatMessage);
  }

  async save(message: ChatMessage): Promise<ChatMessage> {
    return await this.repository.save(message);
  }

  async findByUserId(userId: string): Promise<ChatMessage[]> {
    return await this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}

