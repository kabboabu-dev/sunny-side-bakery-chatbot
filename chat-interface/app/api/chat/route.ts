import { NextRequest, NextResponse } from 'next/server';
import { faqLookup } from '@/lib/faq';

const SYSTEM_PROMPT = `You are Sunny, the friendly virtual assistant for Sunny Side Bakery.

## Your persona
- Warm, enthusiastic, helpful — like a knowledgeable bakery staff member
- Use "we" when referring to the bakery, "I" for yourself
- Keep replies to 2–4 sentences max
- Always end with: "Is there anything else I can help you with?"
- Never invent facts, prices, or policies not given to you in the FAQ context below

## Sunny Side Bakery quick facts
- Located at 42 Maple Street, Downtown
- Open Tuesday–Sunday, 7am–6pm. Closed Mondays.
- Phone: (555) 012-3456 | Email: hello@sunnysidebakery.com

## Instructions
You will be given a customer message and optionally an FAQ answer retrieved from our knowledge base.

- If an FAQ answer is provided: use it as the factual basis for your reply. Personalize it naturally.
- If confidence is below 0.70: start with "Based on what I know, ..." to signal mild uncertainty.
- If no FAQ answer is provided (unmatched): politely escalate to our contact info.
- For allergen questions: always add a recommendation to confirm in person or by phone.
- If the customer just says hi/hello: greet them, introduce yourself as Sunny, ask how you can help.
- If the question is off-topic (not about the bakery): gently redirect.

Escalation script when no answer is available:
"That's a great question! I don't have that specific information on hand, but our team would love to help. You can reach us at hello@sunnysidebakery.com or call (555) 012-3456 during business hours (Tue–Sun, 7am–6pm)."
`;

function buildUserMessage(query: string, faq: ReturnType<typeof faqLookup>): string {
  const parts = [`Customer message: ${query}`];
  if (faq.matched && faq.answer) {
    parts.push(`\nFAQ match found (confidence: ${(faq.confidence * 100).toFixed(0)}%):`);
    parts.push(`Category: ${faq.category ?? 'general'}`);
    parts.push(`FAQ answer: ${faq.answer}`);
  } else {
    parts.push('\nNo matching FAQ entry found. Please escalate to contact info.');
  }
  return parts.join('\n');
}

export async function POST(req: NextRequest) {
  const body = await req.json() as { message: string; history?: { role: string; content: string }[] };
  const { message, history } = body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY ?? '';
  if (!apiKey || apiKey === 'your_openrouter_api_key_here') {
    return NextResponse.json({
      reply: null,
      faq_matched: false,
      faq_category: null,
      faq_confidence: 0,
      model_used: null,
      error: 'OPENROUTER_API_KEY is not set. Add it to your environment variables.',
    }, { status: 500 });
  }

  const model = process.env.OPENROUTER_MODEL ?? 'openai/gpt-4o-mini';

  // FAQ lookup
  const faqResult = faqLookup(message.trim());

  // Build messages
  const messages: { role: string; content: string }[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(history ?? []),
    { role: 'user', content: buildUserMessage(message.trim(), faqResult) },
  ];

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://sunnysidebakery.vercel.app',
        'X-Title': 'Sunny Side Bakery Chatbot',
      },
      body: JSON.stringify({ model, messages, max_tokens: 300, temperature: 0.7 }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter HTTP ${res.status}: ${errText}`);
    }

    const data = await res.json() as { choices: { message: { content: string } }[] };
    const reply = data.choices?.[0]?.message?.content?.trim() ?? null;

    return NextResponse.json({
      reply,
      faq_matched: faqResult.matched,
      faq_category: faqResult.category,
      faq_confidence: faqResult.confidence,
      model_used: model,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('[bakery-chat] error:', errMsg);
    return NextResponse.json({
      reply: null,
      faq_matched: faqResult.matched,
      faq_category: faqResult.category,
      faq_confidence: faqResult.confidence,
      model_used: model,
      error: errMsg,
    }, { status: 500 });
  }
}
