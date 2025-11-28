/**
 * Value object representing a chat response
 */
export class ChatResponse {
  constructor(
    public readonly answer: string,
    public readonly tokens: number,
    public readonly remainingQuota: number
  ) {
    if (tokens < 0) {
      throw new Error('Tokens must be non-negative');
    }
    if (remainingQuota < 0) {
      throw new Error('Remaining quota must be non-negative');
    }
  }
}

