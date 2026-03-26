import { Message } from '@/lib/types';
import { formatTime, categoryLabel } from '@/lib/utils';

interface Props {
  message: Message;
  isLatest?: boolean;
}

export default function ChatBubble({ message, isLatest }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div
        className="flex items-end justify-end gap-2"
        style={{
          animation: isLatest ? 'msgSlideRight 0.3s ease both' : undefined,
        }}
      >
        <div className="flex flex-col items-end gap-1" style={{ maxWidth: '72%' }}>
          <div
            className="rounded-2xl rounded-br-sm px-4 py-3 leading-relaxed"
            style={{
              background: 'var(--bubble-user-bg)',
              color: 'var(--bubble-user-text)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.9rem',
              fontWeight: 500,
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.25)',
            }}
          >
            {message.content}
          </div>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)', paddingRight: 4 }}>
            {formatTime(message.timestamp)}
          </span>
        </div>

        {/* User avatar */}
        <div
          className="shrink-0 flex items-center justify-center rounded-full text-sm font-bold"
          style={{
            width: 32,
            height: 32,
            background: 'var(--accent-deep)',
            color: '#fff',
            fontFamily: 'var(--font-display)',
          }}
        >
          You
        </div>
      </div>
    );
  }

  // Assistant bubble
  return (
    <div
      className="flex items-start gap-3"
      style={{
        animation: isLatest ? 'msgSlideLeft 0.3s ease both' : undefined,
      }}
    >
      {/* Sunny avatar with sun-ray halo */}
      <div className="relative shrink-0" style={{ width: 36, height: 36 }}>
        <div className="sun-ray-halo" />
        <div
          className="avatar-pulse relative z-10 flex items-center justify-center rounded-full text-lg"
          style={{
            width: 36,
            height: 36,
            background: 'linear-gradient(135deg, #FDE68A 0%, #F59E0B 100%)',
          }}
        >
          ☀️
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-1" style={{ maxWidth: '72%' }}>
        <div
          className="rounded-2xl rounded-tl-sm px-4 py-3 leading-relaxed"
          style={{
            background: 'var(--bubble-assistant-bg)',
            border: '1px solid var(--bubble-assistant-border)',
            borderLeft: '3px solid var(--accent)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem',
            color: 'var(--text)',
            lineHeight: 1.65,
          }}
        >
          {message.content}
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-2 pl-1">
          <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>
            {formatTime(message.timestamp)}
          </span>

          {message.faqMatched && message.faqCategory && (
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5"
              style={{
                fontSize: '0.62rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                background: 'var(--accent-dim)',
                color: 'var(--accent-deep)',
                border: '1px solid var(--accent)',
              }}
            >
              {categoryLabel(message.faqCategory)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
