import { useCallback, useState } from 'react'

const KEY = 'nails_favorites'

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

/** "Me gusta" locales de la clienta (solo en su navegador). */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>(read)

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* almacenamiento no disponible: queda en memoria */
      }
      return next
    })
  }, [])

  return { isFavorite: (id: string) => ids.includes(id), toggle }
}
