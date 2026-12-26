const CONFETTI_PIECES = [
  { left: '6%', color: '#f43f5e', delay: '0ms', size: 10 },
  { left: '14%', color: '#f59e0b', delay: '120ms', size: 12 },
  { left: '22%', color: '#10b981', delay: '60ms', size: 9 },
  { left: '31%', color: '#3b82f6', delay: '180ms', size: 11 },
  { left: '40%', color: '#a855f7', delay: '40ms', size: 10 },
  { left: '48%', color: '#ec4899', delay: '150ms', size: 12 },
  { left: '57%', color: '#14b8a6', delay: '90ms', size: 9 },
  { left: '66%', color: '#eab308', delay: '210ms', size: 11 },
  { left: '75%', color: '#6366f1', delay: '50ms', size: 10 },
  { left: '84%', color: '#22c55e', delay: '170ms', size: 12 },
  { left: '92%', color: '#fb7185', delay: '100ms', size: 10 },
];

export function ConfettiBurst() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-hidden="true"
    >
      {CONFETTI_PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="absolute top-0 rounded-sm animate-confetti"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size * 0.65,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
          }}
        />
      ))}
    </div>
  );
}
