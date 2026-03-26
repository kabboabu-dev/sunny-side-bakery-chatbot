/**
 * faq.ts
 * TypeScript port of bakery_faq_lookup.py — deterministic keyword-matching FAQ lookup.
 */

import faqData from './bakery_faq_data.json';

interface FaqEntry {
  id: string;
  category: string;
  questions: string[];
  answer: string;
}

export interface FaqResult {
  matched: boolean;
  category: string | null;
  question: string | null;
  answer: string | null;
  confidence: number;
  error?: string;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreMatch(queryTokens: Set<string>, candidateTokens: Set<string>): number {
  if (candidateTokens.size === 0) return 0;
  const intersection = new Set([...queryTokens].filter(t => candidateTokens.has(t)));
  const union = new Set([...queryTokens, ...candidateTokens]);
  return intersection.size / union.size;
}

export function faqLookup(query: string): FaqResult {
  if (!query || !query.trim()) {
    return { matched: false, category: null, question: null, answer: null, confidence: 0, error: 'Empty query.' };
  }

  const faqs = (faqData as { faqs: FaqEntry[] }).faqs;
  const queryTokens = new Set(normalize(query).split(' '));

  let bestScore = 0;
  let bestEntry: FaqEntry | null = null;

  for (const entry of faqs) {
    for (const trigger of entry.questions) {
      const triggerTokens = new Set(normalize(trigger).split(' '));
      const score = scoreMatch(queryTokens, triggerTokens);
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }
  }

  const THRESHOLD = 0.15;

  if (bestEntry && bestScore >= THRESHOLD) {
    return {
      matched: true,
      category: bestEntry.category,
      question: bestEntry.questions[0],
      answer: bestEntry.answer,
      confidence: Math.round(bestScore * 10000) / 10000,
    };
  }

  return {
    matched: false,
    category: null,
    question: query,
    answer: null,
    confidence: bestEntry ? Math.round(bestScore * 10000) / 10000 : 0,
  };
}
