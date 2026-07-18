import { Suspense, lazy, useEffect, useState, type ComponentType } from 'react'
import { X } from 'lucide-react'
import { content } from '@/data/content'
import { useAppStore } from '@/store/useAppStore'
import type { PanelSection } from '@/types'
import styles from '@/components/ui/SectionPanel.module.css'

// Code-split: each panel's content only loads when first opened.
const Projects = lazy(() => import('@/components/ui/Projects'))
const About = lazy(() => import('@/components/ui/About'))
const Resume = lazy(() => import('@/components/ui/Resume'))
const Contact = lazy(() => import('@/components/ui/Contact'))

const PANELS: Record<PanelSection, ComponentType> = {
  projects: Projects,
  about: About,
  resume: Resume,
  contact: Contact,
}

export function SectionPanel() {
  const active = useAppStore((s) => s.activeSection)
  const closeByUser = useAppStore((s) => s.closeByUser)
  // `shown` lags `active` so the slide-out animation can play before unmount.
  const [shown, setShown] = useState<PanelSection | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (active) {
      setShown(active)
      const raf = requestAnimationFrame(() => setOpen(true))
      return () => cancelAnimationFrame(raf)
    }
    setOpen(false)
    const id = window.setTimeout(() => setShown(null), 200)
    return () => window.clearTimeout(id)
  }, [active])

  if (!shown) return null
  const Content = PANELS[shown]

  return (
    <aside
      className={`${styles.panel} ${open ? styles.open : ''}`}
      role="dialog"
      aria-label={content.sectionTitles[shown]}
    >
      <header className={styles.header}>
        <h2 className={styles.title}>{content.sectionTitles[shown]}</h2>
        <button
          type="button"
          className={styles.close}
          onClick={closeByUser}
          aria-label="Close panel (Esc)"
        >
          <X size={20} aria-hidden />
        </button>
      </header>
      <div className={styles.body}>
        <Suspense
          fallback={
            <div className={styles.skeleton} aria-hidden>
              <span />
              <span />
              <span />
            </div>
          }
        >
          <Content />
        </Suspense>
      </div>
    </aside>
  )
}
