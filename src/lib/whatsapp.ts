import type { BookingRequest } from '../types'
import { displayPrice, onlyDigits } from './format'
import { photoTitle } from './labels'

/** Link corto al diseño dentro del catálogo (abre la foto ampliada). */
export function designLink(photoId: string): string {
  return `${window.location.origin}/?d=${photoId.slice(0, 8)}`
}

/**
 * Texto prellenado del pedido de turno.
 * Sin emojis: algunos WhatsApp los muestran como "�" al llegar por link.
 */
export function buildBookingMessage(req: BookingRequest, brandName: string, showPrices: boolean): string {
  const lines = [`¡Hola ${brandName}!`, `Soy ${req.name.trim()} y quiero reservar un turno.`, '']

  if (req.service) {
    const price = showPrices ? displayPrice(req.service.price) : null
    lines.push(`• Servicio: ${req.service.name}${price ? ` (${price})` : ''}`)
  } else {
    lines.push('• Servicio: a definir')
  }

  if (req.photo) {
    lines.push(`• Diseño elegido: *${photoTitle(req.photo)}*`, `  Ver diseño: ${designLink(req.photo.id)}`)
  }

  const when = [req.day, req.timeSlot].filter(Boolean).join(' – ')
  lines.push(`• Día / horario preferido: ${when || 'a coordinar'}`, '', '¡Gracias!')

  return lines.join('\n')
}

/**
 * Enlace para abrir WhatsApp con el mensaje listo.
 * Se usa api.whatsapp.com/send (wa.me redirige y a veces rompe acentos/emojis).
 * Sin número configurado, WhatsApp deja elegir el contacto.
 */
export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string {
  const params = new URLSearchParams({ text: message })
  const digits = onlyDigits(phone ?? '')
  if (digits) params.set('phone', digits)
  return `https://api.whatsapp.com/send?${params.toString().replace(/\+/g, '%20')}`
}
