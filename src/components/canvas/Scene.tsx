import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, PerformanceMonitor, ScrollControls } from '@react-three/drei'
import { CameraRig } from '@/components/canvas/CameraRig'
import { Effects } from '@/components/canvas/Effects'
import { HoverOutline } from '@/components/canvas/Hotspots'
import { Lights } from '@/components/canvas/Lights'
import { MobileRig } from '@/components/canvas/MobileRig'
import { Room } from '@/components/canvas/Room'
import { SECTION_ORDER } from '@/lib/constants'
import { useAppStore } from '@/store/useAppStore'
import { useIsMobile } from '@/hooks/useIsMobile'

export function Scene() {
  const quality = useAppStore((s) => s.quality)
  const setQuality = useAppStore((s) => s.setQuality)
  const style = useAppStore((s) => s.style)
  const isMobile = useIsMobile()

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-canvas)' as never }}>
      <Canvas
        flat
        shadows="soft"
        dpr={quality === 'high' ? [1, 2] : [1, 1.5]}
        camera={{ fov: 42, near: 0.1, far: 60, position: [3.2, 2.4, 3.4] }}
        gl={{ antialias: true }}
      >
        <PerformanceMonitor onDecline={() => setQuality('low')}>
          <Suspense fallback={null}>
            <Room />
            <HoverOutline />
            <Lights />
            {isMobile ? (
              <MobileRig />
            ) : (
              <ScrollControls pages={SECTION_ORDER.length} damping={0.25}>
                <CameraRig />
              </ScrollControls>
            )}
            {style === 'realistic' && <Environment preset="apartment" />}
            <Effects />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </div>
  )
}
