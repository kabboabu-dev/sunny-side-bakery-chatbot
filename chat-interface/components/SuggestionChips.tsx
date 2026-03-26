'use client';

const SUGGESTIONS = [
  'What are your hours?',
  'Where are you located?',
  'Do you make custom cakes?',
  'Do you have gluten-free options?',
  'What bread do you bake?',
  'Do you offer catering?',
];

interface Props {
  onSelect: (text: string) => void;
}

export default function SuggestionChips({ onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {SUGGESTIONS.map((s, i) => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          className="rounded-full px-4 py-2 text-sm font-semibold transition-all"
          style={{
            background: 'var(--surface-raised)',
            border: '1.5px solid var(--border)',
            color: 'var(--text)',
            fontFamily: 'var(--font-body)',
            cursor: 'pointer',
            animation: `chipFadeUp 0.4s ease ${i * 0.06}s both`,
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget;
            el.style.background = 'var(--accent-dim)';
            el.style.borderColor = 'var(--accent)';
            el.style.transform = 'translateY(-2px)';
            el.style.boxShadow = '0 4px 12px rgba(245,158,11,0.2)';
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            el.style.background = 'var(--surface-raised)';
            el.style.borderColor = 'var(--border)';
            el.style.transform = '';
            el.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)';
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(0.97)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
