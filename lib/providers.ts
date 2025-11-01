import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages/messages';
import { ModelProvider, ModelConfig, ChatMessage, ChatResponse } from '@/types';

export interface IModelProvider {
  chat(messages: ChatMessage[], config: ModelConfig): Promise<ChatResponse>;
}

export class AnthropicProvider implements IModelProvider {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async chat(messages: ChatMessage[], config: ModelConfig): Promise<ChatResponse> {
    // Convert messages to Anthropic format
    const systemMessage = messages.find(m => m.role === 'system');
    const conversationMessages: MessageParam[] = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      }));

    const response = await this.client.messages.create({
      model: config.model || 'claude-3-5-sonnet-20241022',
      max_tokens: config.maxTokens || 1024,
      temperature: config.temperature ?? 1,
      system: systemMessage?.content,
      messages: conversationMessages,
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Non-text response from Anthropic');
    }

    return {
      message: content.text,
      usage: response.usage ? {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      } : undefined,
    };
  }
}

export class ModelProviderFactory {
  static create(provider: ModelProvider, apiKey: string): IModelProvider {
    switch (provider) {
      case 'anthropic':
        return new AnthropicProvider(apiKey);
      case 'openai':
        // TODO: Implement OpenAI provider
        throw new Error('OpenAI provider not yet implemented');
      case 'google':
        // TODO: Implement Google provider
        throw new Error('Google provider not yet implemented');
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  static getApiKey(provider: ModelProvider): string {
    const envKey = `${provider.toUpperCase()}_API_KEY`;
    const key = process.env[envKey];
    
    if (!key) {
      throw new Error(`API key not found for provider: ${provider}. Please set ${envKey} in your environment variables.`);
    }
    
    return key;
  }
}

