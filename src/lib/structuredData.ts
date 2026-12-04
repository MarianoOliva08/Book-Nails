import { displayPrice, onlyDigits } from './format'
import { SEO } from './seo'
import type { Service, Settings } from '../types'

const SCRIPT_ID = 'ld-negocio-dinamico'

/**
 * Agrega a los datos para Google lo que se carga desde el panel:
 * teléfono de WhatsApp, redes sociales y el catálogo de servicios con precios.
 * Complementa el bloque fijo de index.html (mismo @id).
 */
export function updateBusinessStructuredData(settings: Settings, services: Service[]): void {
  const url = `${window.location.origin}/`
  const phone = onlyDigits(settings.whatsapp_number)
  const sameAs = [settings.instagram_url, settings.tiktok_url].filter((u): u is string => Boolean(u))

  const data = {
    '@context': 'https://schema.org',
    '@type': 'NailSalon',
    '@id': `${url}#negocio`,
    name: SEO.brand,
    url,
    ...(phone ? { telephone: `+${phone}` } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(services.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `Servicios de manicura y pedicura en ${SEO.city}`,
            itemListElement: services.map((s) => {
              const price = settings.show_prices ? displayPrice(s.price) : null
              const amount = price ? Number(price.replace(/\D/g, '')) : NaN
              return {
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: s.name, ...(s.description ? { description: s.description } : {}) },
                ...(Number.isFinite(amount) && amount > 0 ? { price: amount, priceCurrency: 'ARS' } : {}),
              }
            }),
          },
        }
      : {}),
  }

  let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = SCRIPT_ID
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(data)
}
