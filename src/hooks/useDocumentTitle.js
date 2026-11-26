import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title
    document.title = title ? `${title} · LuxuryStay` : 'LuxuryStay — Guest Portal & Hotel Operations'
    return () => {
      document.title = previous
    }
  }, [title])
}
