import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { BRAND_NAME, BRAND_TAGLINE } from '../../lib/brand'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="mt-12 px-6 pb-36 pt-6 text-center text-xs text-plum/60">
      <div aria-hidden className="mx-auto mb-4 h-px max-w-xs bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      <p>
        © {YEAR} <span className="font-serif font-semibold text-plum">{BRAND_NAME}</span> · {BRAND_TAGLINE}
      </p>
      <Link to="/login" className="mt-2 inline-flex items-center gap-1 text-plum/40 transition hover:text-rose">
        <Lock size={11} aria-hidden />
        Admin
      </Link>
    </footer>
  )
}
