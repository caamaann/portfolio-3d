import { useEffect, useRef, useState } from 'react'
import { Box, Moon, Palette, Sun, Volume2, VolumeX } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import styles from '@/components/ui/Toggles.module.css'

export function Toggles() {
  const style = useAppStore((s) => s.style)
  const mode = useAppStore((s) => s.mode)
  const audioOn = useAppStore((s) => s.audioOn)
  const panelOpen = useAppStore((s) => s.activeSection !== null)
  const setStyle = useAppStore((s) => s.setStyle)
  const toggleMode = useAppStore((s) => s.toggleMode)
  const toggleAudio = useAppStore((s) => s.toggleAudio)

  const audioRef = useRef<HTMLAudioElement>(null)
  const [audioMissing, setAudioMissing] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audioOn) {
      audio.volume = 0.35
      audio.play().catch(() => setAudioMissing(true))
    } else {
      audio.pause()
    }
  }, [audioOn])

  return (
    <div
      className={`${styles.toggles} ${panelOpen ? styles.shifted : ''}`}
      role="group"
      aria-label="Display settings"
    >
      <button
        type="button"
        className={styles.btn}
        onClick={() => setStyle(style === 'toon' ? 'realistic' : 'toon')}
        aria-pressed={style === 'realistic'}
        title={style === 'toon' ? 'Switch to realistic style' : 'Switch to toon style'}
      >
        {style === 'toon' ? <Palette size={18} aria-hidden /> : <Box size={18} aria-hidden />}
        <span>{style === 'toon' ? 'Toon' : 'Real'}</span>
      </button>

      <button
        type="button"
        className={styles.btn}
        onClick={toggleMode}
        aria-pressed={mode === 'night'}
        title={mode === 'day' ? 'Switch to night' : 'Switch to day'}
      >
        {mode === 'day' ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        <span>{mode === 'day' ? 'Day' : 'Night'}</span>
      </button>

      <button
        type="button"
        className={styles.btn}
        onClick={toggleAudio}
        aria-pressed={audioOn}
        disabled={audioMissing}
        title={
          audioMissing
            ? 'Add an mp3 at public/audio/lofi.mp3 to enable ambient audio'
            : audioOn
              ? 'Mute ambient audio'
              : 'Play ambient lofi audio'
        }
      >
        {audioOn ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
        <span className={styles.srOnly}>{audioOn ? 'Mute audio' : 'Play audio'}</span>
      </button>

      <audio
        ref={audioRef}
        src="/audio/lofi.mp3"
        loop
        preload="none"
        onError={() => setAudioMissing(true)}
      />
    </div>
  )
}
