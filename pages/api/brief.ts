import { NextApiRequest, NextApiResponse } from 'next';
import { BriefUpdateRequest, BriefUpdateResponse } from '@/types';
import Anthropic from '@anthropic-ai/sdk';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<BriefUpdateResponse | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const request: BriefUpdateRequest = req.body;

    if (!request.type) {
      return res.status(400).json({ error: 'Request type is required' });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
    }

    const client = new Anthropic({ apiKey });

    let prompt = '';
    let model = 'claude-sonnet-4-20250514';
    let maxTokens = 4000;

    switch (request.type) {
      case 'outline':
        if (!request.outlinePromptContent || !request.outlineContent || !request.userPrompt) {
          return res.status(400).json({ error: 'Missing required fields for outline update' });
        }
        
        const outlineChanges = request.lastOutlineContext && request.outlineContent !== request.lastOutlineContext
          ? `\nCHANGES SINCE LAST UPDATE:\nPrevious: ${request.lastOutlineContext}\nCurrent: ${request.outlineContent}`
          : '\nNo changes to outline since last update.';
        
        const documentChanges = request.lastDocumentContext && request.documentContent !== request.lastDocumentContext
          ? `\nDOCUMENT HAS BEEN MODIFIED:\nPrevious: ${request.lastDocumentContext}\nCurrent: ${request.documentContent}`
          : '\nNo changes to document since last update.';

        prompt = `${request.outlinePromptContent}

CURRENT OUTLINE:
${request.outlineContent}
${outlineChanges}
${documentChanges}

USER REQUEST: ${request.userPrompt}

Respond with ONLY the updated outline, no explanations.`;
        maxTokens = 2000;
        break;

      case 'document':
        if (!request.documentPromptContent || !request.documentContent || !request.outlineContent || !request.userPrompt) {
          return res.status(400).json({ error: 'Missing required fields for document update' });
        }

        const docOutlineChanges = request.lastOutlineContext && request.outlineContent !== request.lastOutlineContext
          ? `\nOUTLINE CHANGES SINCE LAST UPDATE:\nPrevious: ${request.lastOutlineContext}\nCurrent: ${request.outlineContent}`
          : '\nNo changes to outline since last update.';
        
        const docChanges = request.lastDocumentContext && request.documentContent !== request.lastDocumentContext
          ? `\nDOCUMENT CHANGES SINCE LAST UPDATE:\nPrevious: ${request.lastDocumentContext}\nCurrent: ${request.documentContent}`
          : '\nNo changes to document since last update.';

        prompt = `${request.documentPromptContent}

CURRENT OUTLINE (STRUCTURE TO FOLLOW):
${request.outlineContent}

CURRENT DOCUMENT:
${request.documentContent}
${docOutlineChanges}
${docChanges}

USER REQUEST: ${request.userPrompt}

Respond with ONLY the updated document text, no explanations.`;
        maxTokens = 4000;
        break;

      case 'critique':
        if (!request.critiquePromptContent || !request.outlineContent || !request.documentContent) {
          return res.status(400).json({ error: 'Missing required fields for critique' });
        }

        prompt = `${request.critiquePromptContent}

OUTLINE:
${request.outlineContent}

FULL DOCUMENT:
${request.documentContent}`;
        maxTokens = 4000;
        break;

      case 'summary':
        if (!request.previousOutline || !request.previousDocument || !request.outlineContent || !request.documentContent) {
          return res.status(400).json({ error: 'Missing required fields for summary' });
        }

        prompt = `Compare these two versions of a product brief and write a concise 1-2 sentence summary of what changed.

PREVIOUS OUTLINE:
${request.previousOutline}

NEW OUTLINE:
${request.outlineContent}

PREVIOUS DOCUMENT:
${request.previousDocument}

NEW DOCUMENT:
${request.documentContent}

Write only a brief summary of the changes (1-2 sentences), no preamble.`;
        model = 'claude-haiku-4-20250514';
        maxTokens = 200;
        break;

      default:
        return res.status(400).json({ error: 'Invalid request type' });
    }

    const response = await client.messages.create({
      model,
      max_tokens: maxTokens,
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Non-text response from Anthropic');
    }

    return res.status(200).json({ content: content.text.trim() });
  } catch (error: any) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error' 
    });
  }
}

