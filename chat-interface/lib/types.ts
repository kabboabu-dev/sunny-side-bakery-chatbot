export type MessageRole = 'user' | 'assistant';
export type ChatStatus = 'idle' | 'sending' | 'error';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  faqMatched?: boolean;
  faqCategory?: string | null;
  faqConfidence?: number;
}

export interface ChatApiResponse {
  reply: string | null;
  faq_matched: boolean;
  faq_category: string | null;
  faq_confidence: number;
  model_used: string | null;
  error?: string;
}
