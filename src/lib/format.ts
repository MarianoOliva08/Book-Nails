const ars = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

/**
 * Muestra el precio tal como lo cargó la administradora.
 * Si escribió solo números ("20000"), lo formatea como "$20.000".
 */
export function displayPrice(price: string | null | undefined): string | null {
  const value = price?.trim()
  if (!value) return null
  if (/^\d+$/.test(value)) return `$${ars.format(Number(value))}`
  return value
}

/** Deja solo dígitos (para el número de WhatsApp). */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}
