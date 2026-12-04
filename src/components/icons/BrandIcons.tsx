import type { SVGProps } from 'react'

/** Íconos de redes (lucide-react ya no incluye marcas). Trazo fino, heredan color. */
type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export function InstagramIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  )
}

export function WhatsAppIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.64 16.25A8.5 8.5 0 1 1 7.75 19.36L3.5 20.5Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M9.2 8.3c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.6-2.4.3-2.3-.8-4.1-2.6-4.9-4.9-.3-.9-.1-1.8.3-2.4z"
      />
    </svg>
  )
}

export function TikTokIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 3c.5 2.6 2.3 4.3 5 4.6" />
    </svg>
  )
}

/** Frasco de esmalte de uñas (tapa alta + frasco con esmalte). */
export function NailPolishIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="9.5" y="1.75" width="5" height="7.5" rx="1.2" fill="currentColor" stroke="none" />
      <path d="M8.75 9.25h6.5v2h-6.5z" fill="currentColor" stroke="none" />
      <rect x="5" y="11.25" width="14" height="11" rx="3.2" />
      <path d="M5.4 15.6c2.2-1 4.4 1 6.6 0s4.4-1 6.6 0V19a3.2 3.2 0 0 1-3.2 3.2H8.6A3.2 3.2 0 0 1 5.4 19Z" fill="currentColor" stroke="none" opacity=".9" />
      <path d="M7.6 13.4v1.2" />
    </svg>
  )
}
