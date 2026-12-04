/** Brillos dorados posicionados de forma fija (sin aleatoriedad en render). */
const DOTS: [number, number, number, number][] = [
  // [x%, y%, tamaño px, delay s]
  [8, 18, 2, 0], [15, 62, 1.5, 1.2], [22, 30, 3, 0.4], [28, 8, 1.5, 2.1], [33, 70, 2, 0.9],
  [66, 12, 2, 1.6], [72, 66, 1.5, 0.3], [78, 26, 3, 1.1], [86, 52, 2, 2.4], [93, 14, 1.5, 0.7],
  [12, 40, 1.5, 2.8], [90, 38, 1.5, 1.9], [60, 80, 1.5, 0.5], [40, 18, 1.5, 2.5], [97, 70, 2, 1.4],
  [4, 78, 2, 0.2], [50, 6, 1.5, 1.7], [82, 84, 1.5, 2.2],
]
const STARS: [number, number, number, number][] = [
  [18, 24, 12, 0.6], [84, 20, 14, 1.8], [94, 56, 10, 0.2], [6, 54, 9, 2.3], [70, 40, 8, 1.1],
]

export function GoldSparkles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {DOTS.map(([x, y, s, d], i) => (
        <span
          key={`d${i}`}
          className="absolute animate-twinkle rounded-full bg-gold-light shadow-[0_0_6px_1px_rgba(236,215,142,0.8)]"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}
        />
      ))}
      {STARS.map(([x, y, s, d], i) => (
        <svg
          key={`s${i}`}
          viewBox="0 0 24 24"
          className="absolute animate-twinkle text-gold-light drop-shadow-[0_0_4px_rgba(236,215,142,0.9)]"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}
        >
          <path fill="currentColor" d="M12 0c.8 6.5 5.5 11.2 12 12-6.5.8-11.2 5.5-12 12-.8-6.5-5.5-11.2-12-12C6.5 11.2 11.2 6.5 12 0Z" />
        </svg>
      ))}
    </div>
  )
}

/** Estrella de 4 puntas dorada (para títulos). */
export function GoldStar({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`text-gold ${className}`} aria-hidden>
      <path fill="currentColor" d="M12 0c.8 6.5 5.5 11.2 12 12-6.5.8-11.2 5.5-12 12-.8-6.5-5.5-11.2-12-12C6.5 11.2 11.2 6.5 12 0Z" />
    </svg>
  )
}
