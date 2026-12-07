import { useEffect } from 'react'
import { NAME } from '@/lib/meta'

/** Sets the tab title. Public pages pass a full title from src/lib/meta.ts; a short one (dashboard) gets " · OshAds" added. */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (title) document.title = title.includes(NAME) ? title : `${title} · ${NAME}`
  }, [title])
}
