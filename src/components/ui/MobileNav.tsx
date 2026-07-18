import { FileText, FolderGit2, Home, Mail, User, type LucideIcon } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import type { SectionId } from '@/types'
import styles from '@/components/ui/MobileNav.module.css'

const ITEMS: readonly { id: SectionId; label: string; Icon: LucideIcon }[] = [
  { id: 'overview', label: 'Home', Icon: Home },
  { id: 'projects', label: 'Projects', Icon: FolderGit2 },
  { id: 'about', label: 'About', Icon: User },
  { id: 'resume', label: 'Resume', Icon: FileText },
  { id: 'contact', label: 'Contact', Icon: Mail },
]

/** Bottom navigation for the mobile fallback (replaces scroll). */
export function MobileNav() {
  const activeSection = useAppStore((s) => s.activeSection)

  const go = (id: SectionId) => {
    const st = useAppStore.getState()
    if (st.activeSection) st.closeAuto()
    st.flyTo(id)
  }

  return (
    <nav className={styles.nav} aria-label="Sections">
      {ITEMS.map(({ id, label, Icon }) => {
        const isActive = id === 'overview' ? activeSection === null : activeSection === id
        return (
          <button
            key={id}
            type="button"
            className={`${styles.item} ${isActive ? styles.active : ''}`}
            onClick={() => go(id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
