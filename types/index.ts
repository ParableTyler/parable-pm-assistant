export type ModelProvider = 'anthropic' | 'openai' | 'google';

export interface ModelConfig {
  provider: ModelProvider;
  model: string;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  config: ModelConfig;
}

export interface ChatResponse {
  message: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface AppConfig {
  defaultProvider: ModelProvider;
  defaultModel: string;
  defaultTemperature: number;
  defaultMaxTokens: number;
}

// Brief Editor Types
export interface BriefUpdateRequest {
  type: 'outline' | 'document' | 'critique' | 'summary';
  userPrompt?: string;
  outlineContent?: string;
  documentContent?: string;
  outlinePromptContent?: string;
  documentPromptContent?: string;
  critiquePromptContent?: string;
  lastOutlineContext?: string;
  lastDocumentContext?: string;
  previousOutline?: string;
  previousDocument?: string;
}

export interface BriefUpdateResponse {
  content: string;
}

