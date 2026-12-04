import type { ReactNode } from 'react'

export interface SocialItem {
  key: string
  label: string
  href: string | null
  icon: ReactNode
}

/** Botón circular oscuro con aro dorado (Instagram / WhatsApp / TikTok). */
export function SocialButton({ item, size = 'lg' }: { item: SocialItem; size?: 'lg' | 'sm' }) {
  const dims = size === 'lg' ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-10 w-10'
  const cls = `grid ${dims} place-items-center rounded-full bg-gradient-to-b from-[#1e1a1c] to-ink text-white ring-1 ring-gold/60 shadow-[0_0_18px_-4px_rgba(212,175,55,0.55)] transition`

  if (!item.href) {
    return (
      <span title={`${item.label} (próximamente)`} aria-label={`${item.label} (próximamente)`} className={`${cls} opacity-70`}>
        {item.icon}
      </span>
    )
  }
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={item.label}
      className={`${cls} hover:scale-105 hover:text-rose hover:ring-gold focus-visible:outline-2 focus-visible:outline-rose`}
    >
      {item.icon}
    </a>
  )
}
