/**
 * Value object representing a chat request
 */
export class ChatRequest {
  constructor(
    public readonly userId: string,
    public readonly question: string
  ) {
    if (!userId || userId.trim().length === 0) {
      throw new Error('UserId is required');
    }
    if (!question || question.trim().length === 0) {
      throw new Error('Question is required');
    }
  }
}

