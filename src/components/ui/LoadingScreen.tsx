import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useAppStore } from '@/store/useAppStore'
import styles from '@/components/ui/LoadingScreen.module.css'

const BOOT_LINES: readonly { at: number; text: string }[] = [
  { at: 0, text: '> npm run salman' },
  { at: 4, text: '  - fetching room geometry (draco)…' },
  { at: 30, text: '  - decompressing meshes…' },
  { at: 55, text: '  - compiling materials & shaders…' },
  { at: 80, text: '  - waking up the cat…' },
  { at: 100, text: '  ok: ready — welcome in' },
]

const BAR_WIDTH = 22

/**
 * Initial loader: a full-screen terminal boot sequence shown from first
 * paint until the glbs (and Draco decoder) are actually loaded — the bar is
 * driven by drei's useProgress, not fake timers.
 */
export function LoadingScreen() {
  const { progress, active } = useProgress()
  const loaded = useAppStore((s) => s.loaded)
  const setLoaded = useAppStore((s) => s.setLoaded)
  const [display, setDisplay] = useState(0)
  const [gone, setGone] = useState(false)

  // Ease the displayed percentage toward the real progress so the coarse
  // per-file jumps still read as a smooth boot.
  useEffect(() => {
    let raf = 0
    const tick = () => {
      setDisplay((current) => {
        if (current >= progress) return current
        return Math.min(progress, current + Math.max(0.4, (progress - current) * 0.12))
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [progress])

  // Done: real progress complete AND the bar has caught up.
  useEffect(() => {
    if (loaded || active || progress < 100 || display < 99.5) return
    const id = window.setTimeout(setLoaded, 500)
    return () => window.clearTimeout(id)
  }, [loaded, active, progress, display, setLoaded])

  // Remove from the DOM after the fade-out.
  useEffect(() => {
    if (!loaded) return
    const id = window.setTimeout(() => setGone(true), 800)
    return () => window.clearTimeout(id)
  }, [loaded])

  if (gone) return null

  const pct = Math.min(100, Math.round(display))
  const blocks = Math.round((pct / 100) * BAR_WIDTH)

  return (
    <div
      className={`${styles.loader} ${loaded ? styles.fadeOut : ''}`}
      role="status"
      aria-label={`Loading ${pct}%`}
    >
      <div className={styles.terminal}>
        {BOOT_LINES.filter((line) => pct >= line.at).map((line) => (
          <div key={line.text} className={styles.line}>
            {line.text}
          </div>
        ))}
        <div className={styles.bar}>
          [{'█'.repeat(blocks)}
          {'░'.repeat(BAR_WIDTH - blocks)}] {pct}%<span className={styles.cursor} aria-hidden />
        </div>
      </div>
    </div>
  )
}
