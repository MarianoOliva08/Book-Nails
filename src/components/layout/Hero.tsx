import { BRAND_NAME, BRAND_TAGLINE } from '../../lib/brand'
import { SEO } from '../../lib/seo'
import { onlyDigits } from '../../lib/format'
import type { Settings } from '../../types'
import { Butterfly } from '../decor/Butterfly'
import { GoldSparkles } from '../decor/Sparkles'
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from '../icons/BrandIcons'
import { BrandLogo } from './BrandLogo'
import { SocialButton, type SocialItem } from './SocialLinks'

export function Hero({ settings }: { settings: Settings }) {
  const phone = onlyDigits(settings.whatsapp_number)
  const instagram: SocialItem = {
    key: 'instagram',
    label: 'Instagram',
    href: settings.instagram_url || null,
    icon: <InstagramIcon className="h-[55%] w-[55%]" />,
  }
  const whatsapp: SocialItem = {
    key: 'whatsapp',
    label: 'WhatsApp',
    href: phone ? `https://wa.me/${phone}` : null,
    icon: <WhatsAppIcon className="h-[58%] w-[58%]" />,
  }
  const tiktok: SocialItem | null = settings.tiktok_url
    ? { key: 'tiktok', label: 'TikTok', href: settings.tiktok_url, icon: <TikTokIcon className="h-[50%] w-[50%]" /> }
    : null

  return (
    <header className="relative overflow-hidden bg-ink pb-16 pt-6 text-center sm:pb-20 sm:pt-8">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-4 h-64 w-80 -translate-x-1/2 rounded-full bg-rose/20 blur-3xl" />
      <GoldSparkles />

      <Butterfly className="absolute left-[7%] top-4 w-14 -rotate-12 opacity-90 sm:left-[12%] sm:w-20" />
      <Butterfly className="absolute right-[7%] top-12 w-11 rotate-12 opacity-80 sm:right-[12%] sm:w-16" />

      <div className="relative mx-auto grid max-w-3xl grid-cols-[auto_1fr_auto] items-end gap-2 px-5 sm:px-10">
        <div className="pb-2">
          <SocialButton item={instagram} />
        </div>
        <div className="flex flex-col items-center">
          <h1 className="sr-only">
            {BRAND_NAME} · Manicura y pedicura en {SEO.city}, {SEO.region}
          </h1>
          <BrandLogo />
        </div>
        <div className="pb-2">
          <SocialButton item={whatsapp} />
        </div>
      </div>

      {tiktok && (
        <div className="relative mt-3 flex justify-center">
          <SocialButton item={tiktok} size="sm" />
        </div>
      )}

      <div className="relative mx-auto mt-3 w-[78%] max-w-md border-t border-gold/70 pt-2 sm:mt-4">
        <p className="font-serif text-[0.8rem] uppercase tracking-[0.06em] text-white sm:text-sm">{BRAND_TAGLINE}</p>
      </div>

      <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-9 w-full sm:h-12">
        <path d="M0,4 C70,2 120,34 200,34 C280,34 330,6 400,0 L400,40 L0,40 Z" className="fill-petal" />
        <path d="M0,4 C70,2 120,34 200,34 C280,34 330,6 400,0" fill="none" stroke="url(#heroGold)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        <defs>
          <linearGradient id="heroGold" x1="0" x2="1">
            <stop offset="0" stopColor="#a8842a" />
            <stop offset=".5" stopColor="#ecd78e" />
            <stop offset="1" stopColor="#a8842a" />
          </linearGradient>
        </defs>
      </svg>
    </header>
  )
}
