import { useEffect } from 'react'

/**
 * Título de la pestaña y, si hace falta, "noindex" para que Google
 * no muestre páginas privadas (login / admin).
 */
export function usePageMeta(title: string, { noindex = false } = {}) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title

    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const previousRobots = robots?.content
    if (robots && noindex) robots.content = 'noindex, nofollow'

    return () => {
      document.title = previousTitle
      if (robots && previousRobots !== undefined) robots.content = previousRobots
    }
  }, [title, noindex])
}
