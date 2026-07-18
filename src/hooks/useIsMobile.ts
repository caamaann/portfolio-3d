import { useSyncExternalStore } from 'react'
import { MOBILE_BREAKPOINT } from '@/lib/constants'

const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(callback: () => void): () => void {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches
}

/** True below the mobile breakpoint (OrbitControls + bottom nav mode). */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot)
}
