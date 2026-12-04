import type { GalleryFilter, NailColor, PhotoCategory } from '../types'

export const CATEGORY_LABEL: Record<PhotoCategory, string> = {
  work: 'Mis trabajos',
  reference: 'Referencia',
}

export const GALLERY_TABS: { value: GalleryFilter; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'work', label: 'Mis trabajos' },
  { value: 'reference', label: 'Referencias' },
]

/** Degradés lindos para los colores predeterminados; el resto usa su hex. */
const PRESET_SWATCH: Record<string, string> = {
  blancas: '#ffffff',
  moradas: 'linear-gradient(135deg, #c9a6ea, #7a3fa8)',
  rosas: 'linear-gradient(135deg, #f7b8cc, #e85d88)',
  rojas: 'linear-gradient(135deg, #d7264f, #7d1d3a)',
  nude: 'linear-gradient(135deg, #f1d6c6, #c9a48a)',
  oscuras: 'linear-gradient(135deg, #444, #0f0f0f)',
  doradas: 'linear-gradient(135deg, #ecd78e, #d4af37 55%, #a8842a)',
}

export const PRESET_COLOR_SLUGS = Object.keys(PRESET_SWATCH)

export const ALL_COLORS_SWATCH =
  'conic-gradient(#ffffff, #b58ad8, #e85d88, #a3173a, #d9b49a, #1f1f1f, #d4af37, #ffffff)'

export function colorSwatch(color: Pick<NailColor, 'slug' | 'hex'>): string {
  return PRESET_SWATCH[color.slug] ?? `linear-gradient(135deg, color-mix(in srgb, ${color.hex} 55%, white), ${color.hex})`
}

/** Etiqueta de un color (o el slug si todavía no cargó la lista). */
export function colorLabel(colors: NailColor[], slug: string): string {
  return colors.find((c) => c.slug === slug)?.label ?? slug
}

/** "Verde Agua" → "verde-agua" (sin acentos ni símbolos). */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Nombre a mostrar de una foto (el título es opcional). */
export function photoTitle(photo: { title: string | null; category: PhotoCategory }): string {
  return photo.title?.trim() || (photo.category === 'work' ? 'Mi trabajo' : 'Referencia')
}
