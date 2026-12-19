const COLORS = ['#ff5c58', '#3478f6', '#ffc72c', '#2dbe6c', '#ffffff']

const PIECES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 40) / 10,
  duration: 3.5 + ((i * 29) % 25) / 10,
  drift: ((i * 17) % 120) - 60,
  color: COLORS[i % COLORS.length],
}))

export function Confetti() {
  return (
    <div aria-hidden="true">
      {PIECES.map((piece, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${piece.left}%`,
              background: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              '--drift': `${piece.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
