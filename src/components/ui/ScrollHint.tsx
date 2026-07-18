import { useEffect, useState } from 'react'
import { Mouse } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useIsMobile } from '@/hooks/useIsMobile'
import styles from '@/components/ui/ScrollHint.module.css'

/** "Scroll to explore" chip — fades out after the first scroll. */
export function ScrollHint() {
  const loaded = useAppStore((s) => s.loaded)
  const hasScrolled = useAppStore((s) => s.hasScrolled)
  const isMobile = useIsMobile()
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (!hasScrolled) return
    const id = window.setTimeout(() => setGone(true), 500)
    return () => window.clearTimeout(id)
  }, [hasScrolled])

  if (!loaded || isMobile || gone) return null

  return (
    <div className={`${styles.hint} ${hasScrolled ? styles.hidden : ''}`} aria-hidden>
      <Mouse size={16} />
      Scroll to explore
    </div>
  )
}
