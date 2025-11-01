import { NextApiRequest, NextApiResponse } from 'next';
import { ChatRequest, ChatResponse } from '@/types';
import { ModelProviderFactory } from '@/lib/providers';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages, config }: ChatRequest = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    if (!config || !config.provider) {
      return res.status(400).json({ error: 'Config with provider is required' });
    }

    // Get API key from environment
    const apiKey = ModelProviderFactory.getApiKey(config.provider);
    
    // Create provider instance
    const provider = ModelProviderFactory.create(config.provider, apiKey);

    // Make the API call
    const response = await provider.chat(messages, config);

    return res.status(200).json(response);
  } catch (error: any) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error' 
    });
  }
}

