import { MapPin } from 'lucide-react'
import { SEO } from '../../lib/seo'

/** Texto visible para clientas y para Google: qué hace y dónde. */
export function AboutSection() {
  return (
    <section aria-labelledby="sobre-title" className="mx-auto mt-14 max-w-2xl text-center">
      <h2 id="sobre-title" className="font-serif text-xl font-semibold text-plum sm:text-2xl">
        Manicura y pedicura en {SEO.city}
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-plum/75">
        En <strong className="font-semibold text-plum">{SEO.brand}</strong>, tu estudio de uñas en {SEO.city}, {SEO.region}, hacemos{' '}
        soft gel, kapping y esmaltado semipermanente en manos y pies, con diseños personalizados. Mirá trabajos reales, elegí tu
        diseño del catálogo y reservá tu turno por WhatsApp.
      </p>
      <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Servicios">
        {SEO.services.map((s) => (
          <li key={s} className="rounded-full bg-white/55 px-3 py-1 text-xs font-medium text-plum ring-1 ring-gold/40">
            {s}
          </li>
        ))}
      </ul>
      <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-plum/60">
        <MapPin size={14} className="text-rose" aria-hidden />
        {SEO.city}, {SEO.region}, {SEO.countryName}
      </p>
    </section>
  )
}
