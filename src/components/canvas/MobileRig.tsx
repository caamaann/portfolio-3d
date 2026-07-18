import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { SECTION_ORDER } from '@/lib/constants'
import { damp3 } from '@/lib/math'
import { useAppStore } from '@/store/useAppStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useRoomPath } from '@/hooks/useRoomPath'
import type { PanelSection } from '@/types'

/**
 * Mobile fallback (<768px): orbit around the open corner of the diorama;
 * the bottom nav (or a hotspot tap) flies the camera to a stop.
 */
export function MobileRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { stops, looks } = useRoomPath()
  const reduced = useReducedMotion()

  useFrame((state, delta) => {
    const st = useAppStore.getState()
    const controls = controlsRef.current
    if (!controls) return
    controls.enabled = !st.flyTarget
    if (!st.flyTarget) return

    const index = SECTION_ORDER.indexOf(st.flyTarget)
    const targetPos = stops[index]
    const targetLook = looks[index]
    if (!targetPos || !targetLook) {
      st.clearFly()
      return
    }

    const arrive = () => {
      if (st.flyTarget && st.flyTarget !== 'overview') {
        st.openSection(st.flyTarget as PanelSection)
      }
      st.clearFly()
    }

    if (reduced) {
      state.camera.position.copy(targetPos)
      controls.target.copy(targetLook)
      arrive()
    } else {
      damp3(state.camera.position, targetPos, 4, delta)
      damp3(controls.target, targetLook, 4, delta)
      state.camera.lookAt(controls.target)
      if (state.camera.position.distanceTo(targetPos) < 0.03) arrive()
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      enablePan={false}
      // Limits are loose enough to contain every camera stop, so the
      // controls' clamping never fights the fly animation.
      minDistance={0.7}
      maxDistance={7}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 1.86}
      minAzimuthAngle={-0.2}
      maxAzimuthAngle={Math.PI / 2 + 0.2}
      target={[0, 1.1, 0]}
    />
  )
}
