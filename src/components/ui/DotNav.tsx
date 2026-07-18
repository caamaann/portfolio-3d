import { SECTION_NAMES, SECTION_ORDER } from '@/lib/constants'
import { useAppStore } from '@/store/useAppStore'
import type { SectionId } from '@/types'
import styles from '@/components/ui/DotNav.module.css'

/** Desktop right-edge dots: shows the current camera stop, click to jump. */
export function DotNav() {
  const nearestStop = useAppStore((s) => s.nearestStop)

  const go = (id: SectionId) => {
    const st = useAppStore.getState()
    if (st.activeSection) st.closeAuto()
    st.flyTo(id)
  }

  return (
    <nav className={styles.nav} aria-label="Camera stops">
      {SECTION_ORDER.map((id, index) => (
        <button
          key={id}
          type="button"
          className={`${styles.dot} ${index === nearestStop ? styles.active : ''}`}
          onClick={() => go(id)}
          title={SECTION_NAMES[id]}
          aria-label={SECTION_NAMES[id]}
          aria-current={index === nearestStop ? 'step' : undefined}
        >
          <span className={styles.label}>{SECTION_NAMES[id]}</span>
        </button>
      ))}
    </nav>
  )
}
