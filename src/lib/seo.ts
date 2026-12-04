/**
 * Configuración de SEO de Rossi Nails (un solo lugar para editar).
 * Se usa en el build (vite.config.ts → index.html, robots.txt, sitemap.xml)
 * y en la app (títulos por página, datos estructurados dinámicos).
 * No usar import.meta.env acá: este archivo también lo lee Node al compilar.
 */
export const SEO = {
  brand: 'Rossi Nails',
  tagline: 'Tu estilo, nuestra pasión',
  city: 'Cruz del Eje',
  region: 'Córdoba',
  postalCode: 'X5280',
  country: 'AR',
  countryName: 'Argentina',

  /** ~60 caracteres: lo que se ve como título azul en Google. */
  title: 'Rossi Nails | Manicura, Pedicura y Soft Gel en Cruz del Eje',
  /** ~155 caracteres: el texto gris debajo del título en Google. */
  description:
    'Manicurista en Cruz del Eje, Córdoba: uñas soft gel, kapping y semipermanente en manos y pies. Mirá diseños y precios, y reservá tu turno por WhatsApp.',

  /** Servicios que se mencionan en el texto visible y en los datos para Google. Editar según lo que realmente hace. */
  services: ['Soft gel', 'Kapping', 'Esmaltado semipermanente', 'Manicura', 'Pedicura', 'Nail art y diseños'],

  keywords: [
    'manicura Cruz del Eje',
    'manicurista Cruz del Eje',
    'pedicura Cruz del Eje',
    'uñas Cruz del Eje',
    'soft gel Cruz del Eje',
    'kapping',
    'semipermanente',
    'nails Córdoba',
    'uñas esculpidas',
    'nail art',
    'Rossi Nails',
  ],
} as const

/** Datos estructurados base (schema.org NailSalon) que lee Google. */
export function buildStructuredData(siteUrl: string) {
  const url = `${siteUrl}/`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NailSalon',
        '@id': `${url}#negocio`,
        name: SEO.brand,
        alternateName: `${SEO.brand} ${SEO.city}`,
        slogan: SEO.tagline,
        description: SEO.description,
        url,
        image: `${siteUrl}/og-image.jpg`,
        logo: `${siteUrl}/icon-512.png`,
        priceRange: '$$',
        currenciesAccepted: 'ARS',
        address: {
          '@type': 'PostalAddress',
          addressLocality: SEO.city,
          addressRegion: SEO.region,
          postalCode: SEO.postalCode,
          addressCountry: SEO.country,
        },
        areaServed: [
          { '@type': 'City', name: `${SEO.city}, ${SEO.region}` },
          { '@type': 'AdministrativeArea', name: `Departamento ${SEO.city}` },
        ],
        knowsAbout: SEO.services,
      },
      {
        '@type': 'WebSite',
        '@id': `${url}#sitio`,
        url,
        name: SEO.brand,
        inLanguage: 'es-AR',
        publisher: { '@id': `${url}#negocio` },
      },
    ],
  }
}
