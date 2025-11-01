import { ChatRequest, ChatResponse, ChatMessage, ModelConfig } from '@/types';

export class ChatService {
  static async sendMessage(
    messages: ChatMessage[],
    config: ModelConfig
  ): Promise<ChatResponse> {
    const request: ChatRequest = {
      messages,
      config,
    };

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send message');
    }

    return response.json();
  }
}

