import { ChatMessage } from '../entities/ChatMessage';

/**
 * Repository interface for chat message operations
 */
export interface IChatRepository {
  save(message: ChatMessage): Promise<ChatMessage>;
  findByUserId(userId: string): Promise<ChatMessage[]>;
}

