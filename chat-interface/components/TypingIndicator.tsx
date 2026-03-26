export default function TypingIndicator() {
  return (
    <div
      className="flex items-start gap-3"
      style={{ animation: 'msgSlideLeft 0.3s ease both' }}
    >
      {/* Avatar */}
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

      {/* Bubble */}
      <div
        className="flex items-center gap-1 rounded-2xl rounded-tl-sm px-4 py-3"
        style={{
          background: 'var(--bubble-assistant-bg)',
          border: '1px solid var(--bubble-assistant-border)',
          minHeight: 44,
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="block rounded-full"
            style={{
              width: 7,
              height: 7,
              background: 'var(--accent)',
              animation: `typingBounce 1s ease-in-out ${i * 0.18}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
