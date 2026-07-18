import { useEffect } from 'react'
import { content } from '@/data/content'
import { useAppStore } from '@/store/useAppStore'
import { useIsMobile } from '@/hooks/useIsMobile'
import { DotNav } from '@/components/ui/DotNav'
import { MobileNav } from '@/components/ui/MobileNav'
import { ScrollHint } from '@/components/ui/ScrollHint'
import { SectionPanel } from '@/components/ui/SectionPanel'
import { Toggles } from '@/components/ui/Toggles'
import styles from '@/components/ui/Overlay.module.css'

export function Overlay() {
  const isMobile = useIsMobile()
  const loaded = useAppStore((s) => s.loaded)
  const hovered = useAppStore((s) => s.hovered)
  const toast = useAppStore((s) => s.toast)
  const clearToast = useAppStore((s) => s.clearToast)

  // Pointer cursor while hovering a hotspot in the 3D scene.
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  // Esc closes the open panel and returns to free scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const st = useAppStore.getState()
      if (st.activeSection) st.closeByUser()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Toasts auto-dismiss after 3.5s.
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(clearToast, 3500)
    return () => window.clearTimeout(id)
  }, [toast, clearToast])

  return (
    <div className={styles.overlay}>
      <header className={styles.brand}>
        <span className={styles.name}>{content.name}</span>
        <span className={styles.tagline}>{content.tagline}</span>
      </header>
      {loaded && <Toggles />}
      <ScrollHint />
      {loaded && (isMobile ? <MobileNav /> : <DotNav />)}
      <SectionPanel />
      <div className={styles.toastRegion} aria-live="polite">
        {toast && (
          <div key={toast.id} className={styles.toast}>
            {toast.message}
          </div>
        )}
      </div>
    </div>
  )
}
