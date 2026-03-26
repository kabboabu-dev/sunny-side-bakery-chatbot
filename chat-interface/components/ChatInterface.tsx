'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Message, ChatStatus, ChatApiResponse } from '@/lib/types';
import { generateId, loadMessages, saveMessages } from '@/lib/utils';
import ChatBubble from './ChatBubble';
import TypingIndicator from './TypingIndicator';
import SuggestionChips from './SuggestionChips';

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi there! I'm Sunny ☀️, your Sunny Side Bakery assistant. I can help with our hours, menu, custom orders, allergen info, and more. What can I help you with today?",
  timestamp: new Date().toISOString(),
};

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = loadMessages();
    return saved.length > 0 ? saved : [WELCOME_MESSAGE];
  });
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ChatStatus>('idle');
  const [errorText, setErrorText] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isFirstMessage = messages.length === 1 && messages[0].id === 'welcome';

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  // Persist messages
  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  // Auto-resize textarea
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  };

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || status === 'sending') return;

      setErrorText(null);

      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      setStatus('sending');

      // Build history for OpenRouter — exclude welcome message, cap at last 20 messages
      // to avoid hitting token limits on long conversations
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-20)
        .map((m) => ({ role: m.role, content: m.content }));

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, history }),
        });

        const data: ChatApiResponse = await res.json();

        if (data.error) {
          throw new Error(data.error);
        }
        if (!data.reply) {
          throw new Error('No reply received from the assistant.');
        }

        const assistantMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toISOString(),
          faqMatched: data.faq_matched,
          faqCategory: data.faq_category,
          faqConfidence: data.faq_confidence,
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setStatus('idle');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Something went wrong.';
        setErrorText(msg);
        setStatus('error');
      }
    },
    [messages, status]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleClear = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorText(null);
    setStatus('idle');
    localStorage.removeItem('ssb_chat_messages');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        maxWidth: 720,
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}
    >
      {/* ── Header ── */}
      <header
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 40%, #FDE68A 100%)',
          padding: '20px 24px 18px',
          flexShrink: 0,
          boxShadow: '0 4px 24px rgba(245, 158, 11, 0.3)',
        }}
      >
        {/* Animated sun rays behind header */}
        <div className="header-ray header-glow" />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ animation: 'fadeUp 0.5s ease both' }}>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.7rem',
                  fontWeight: 700,
                  color: '#1C1108',
                  lineHeight: 1.15,
                  letterSpacing: '-0.01em',
                }}
              >
                Sunny Side Bakery
              </h1>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.82rem',
                  color: 'rgba(28, 17, 8, 0.72)',
                  marginTop: 3,
                  fontWeight: 600,
                  letterSpacing: '0.03em',
                }}
              >
                Chat with Sunny, our virtual assistant
              </p>
            </div>

            <div
              style={{ display: 'flex', alignItems: 'center', gap: 8, animation: 'fadeIn 0.6s ease 0.15s both' }}
            >
              {/* Online indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#16A34A',
                    boxShadow: '0 0 0 2px rgba(22,163,74,0.3)',
                    display: 'block',
                  }}
                />
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: 'rgba(28,17,8,0.7)',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                  }}
                >
                  Online
                </span>
              </div>

              {/* Clear button */}
              {messages.length > 1 && (
                <button
                  onClick={handleClear}
                  title="Clear conversation"
                  style={{
                    background: 'rgba(28,17,8,0.12)',
                    border: 'none',
                    borderRadius: 8,
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: 'rgba(28,17,8,0.7)',
                    cursor: 'pointer',
                    letterSpacing: '0.03em',
                    fontFamily: 'var(--font-body)',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(28,17,8,0.22)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(28,17,8,0.12)')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Bakery quick info strip */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              marginTop: 10,
              flexWrap: 'wrap',
              animation: 'fadeUp 0.5s ease 0.1s both',
            }}
          >
            {[
              { icon: '🕐', text: 'Tue–Sun, 7am–6pm' },
              { icon: '📍', text: '42 Maple Street, Downtown' },
              { icon: '📞', text: '(555) 012-3456' },
            ].map(({ icon, text }) => (
              <span
                key={text}
                style={{
                  fontSize: '0.73rem',
                  color: 'rgba(28,17,8,0.65)',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {icon} {text}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* ── Message thread ── */}
      <div
        className="chat-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 20px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          backgroundImage:
            'radial-gradient(circle, rgba(245,158,11,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        {/* Messages */}
        {messages.map((msg, i) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isLatest={i === messages.length - 1}
          />
        ))}

        {/* Typing indicator */}
        {status === 'sending' && <TypingIndicator />}

        {/* Error state */}
        {status === 'error' && errorText && (
          <div
            className="anim-msg-left"
            style={{
              background: 'var(--error-bg)',
              border: '1px solid var(--error)',
              borderRadius: 12,
              padding: '12px 16px',
              fontSize: '0.85rem',
              color: 'var(--error)',
              fontFamily: 'var(--font-body)',
            }}
          >
            <strong>Oops!</strong>{' '}
            {errorText.includes('OPENROUTER_API_KEY')
              ? 'The OpenRouter API key is not configured. Please add OPENROUTER_API_KEY to your .env file and restart the dev server.'
              : errorText}
          </div>
        )}

        {/* Suggestion chips — only shown when conversation is fresh */}
        {isFirstMessage && status === 'idle' && (
          <div
            style={{
              padding: '8px 0 4px',
              animation: 'fadeUp 0.5s ease 0.2s both',
            }}
          >
            <p
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-faint)',
                textAlign: 'center',
                marginBottom: 10,
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              Quick questions
            </p>
            <SuggestionChips onSelect={(t) => sendMessage(t)} />
          </div>
        )}

        <div ref={bottomRef} style={{ paddingBottom: 8 }} />
      </div>

      {/* ── Input bar ── */}
      <div
        style={{
          flexShrink: 0,
          background: 'var(--surface)',
          borderTop: '1.5px solid var(--border)',
          padding: '12px 16px 16px',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 10,
            background: 'var(--surface-raised)',
            border: `1.5px solid ${status === 'error' ? 'var(--error)' : 'var(--border)'}`,
            borderRadius: 16,
            padding: '8px 8px 8px 16px',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxShadow:
              status === 'error'
                ? '0 0 0 3px rgba(220,38,38,0.1)'
                : '0 2px 8px rgba(0,0,0,0.04)',
          }}
          onFocusCapture={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = 'var(--accent)';
            el.style.boxShadow = '0 0 0 3px var(--accent-glow)';
          }}
          onBlurCapture={(e) => {
            const el = e.currentTarget;
            if (status !== 'error') {
              el.style.borderColor = 'var(--border)';
              el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
            }
          }}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            placeholder="Ask Sunny anything about the bakery…"
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            disabled={status === 'sending'}
            style={{
              flex: 1,
              resize: 'none',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontFamily: 'var(--font-body)',
              fontSize: '0.9rem',
              color: 'var(--text)',
              lineHeight: 1.5,
              maxHeight: 140,
              overflowY: 'auto',
              paddingTop: 4,
              paddingBottom: 4,
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || status === 'sending'}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              border: 'none',
              background:
                !input.trim() || status === 'sending'
                  ? 'var(--border)'
                  : 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              color: !input.trim() || status === 'sending' ? 'var(--text-faint)' : '#fff',
              cursor: !input.trim() || status === 'sending' ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'all 0.15s',
              boxShadow:
                !input.trim() || status === 'sending'
                  ? 'none'
                  : '0 2px 8px rgba(245,158,11,0.35)',
            }}
            onMouseEnter={(e) => {
              if (!input.trim() || status === 'sending') return;
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 14px rgba(245,158,11,0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = '';
              e.currentTarget.style.boxShadow =
                !input.trim() || status === 'sending'
                  ? 'none'
                  : '0 2px 8px rgba(245,158,11,0.35)';
            }}
            onMouseDown={(e) => {
              if (!input.trim() || status === 'sending') return;
              e.currentTarget.style.transform = 'scale(0.94)';
            }}
            onMouseUp={(e) => {
              if (!input.trim() || status === 'sending') return;
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            aria-label="Send message"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M14.5 8L2 2l2.5 6L2 14l12.5-6z"
                fill="currentColor"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <p
          style={{
            fontSize: '0.67rem',
            color: 'var(--text-faint)',
            textAlign: 'center',
            marginTop: 8,
            fontFamily: 'var(--font-body)',
          }}
        >
          Press Enter to send · Shift+Enter for new line · Powered by Sunny Side Bakery
        </p>
      </div>
    </div>
  );
}
