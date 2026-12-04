import { useId } from 'react'

interface ButterflyProps {
  className?: string
  /** Tonos del degradé de las alas. */
  from?: string
  to?: string
}

/** Mariposa decorativa (SVG propio). */
export function Butterfly({ className = '', from = '#f6b8d4', to = '#c86fb0' }: ButterflyProps) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <g fill={`url(#${id}w)`} stroke="#fff" strokeOpacity=".55" strokeWidth=".8">
        <path d="M31 26C26 12 14 2 6 5c-7 3-3 16 5 20 6 3 14 3 20 1Z" />
        <path d="M33 26c5-14 17-24 25-21 7 3 3 16-5 20-6 3-14 3-20 1Z" />
        <path d="M31 29c-7 1-17 5-18 13-1 7 6 9 11 5 4-4 6-11 7-18Z" />
        <path d="M33 29c7 1 17 5 18 13 1 7-6 9-11 5-4-4-6-11-7-18Z" />
      </g>
      <g fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".7">
        <path d="M30 25C22 18 14 11 8 9M30 25C22 23 15 21 10 19" />
        <path d="M34 25c8-7 16-14 22-16M34 25c8-2 15-4 20-6" />
      </g>
      <rect x="31" y="20" width="2" height="22" rx="1" fill="#5a2140" />
      <path d="M31.5 21c-2-6-5-9-8-10M32.5 21c2-6 5-9 8-10" stroke="#5a2140" strokeWidth=".9" fill="none" strokeLinecap="round" />
    </svg>
  )
}
