import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import { MathUtils, Vector2, Vector3 } from 'three'
import { SECTION_ORDER, SECTION_WINDOW } from '@/lib/constants'
import { damp3, smoothstep01 } from '@/lib/math'
import { useAppStore } from '@/store/useAppStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useRoomPath } from '@/hooks/useRoomPath'
import type { PanelSection } from '@/types'

const SEGMENTS = SECTION_ORDER.length - 1 // 4

/**
 * Drives the camera from the scroll offset: position along a CatmullRom
 * curve through the 5 stops, lookAt smoothly interpolated between the
 * per-stop targets, subtle mouse parallax on top. Click-to-fly animates the
 * scroll position itself, so scroll stays the single source of truth.
 */
export function useScrollCamera(): void {
  const scroll = useScroll()
  const camera = useThree((s) => s.camera)
  const reduced = useReducedMotion()
  const { curve, looks } = useRoomPath()

  const pos = useRef(new Vector3(3.2, 2.4, 3.4))
  const look = useRef(new Vector3(0, 1.1, 0))
  const parallax = useRef(new Vector2())
  // Float mirror of scrollTop during a fly — browsers quantize scrollTop to
  // whole pixels, so damping on the read-back value stalls short of the stop.
  const flying = useRef<{ target: string; top: number } | null>(null)
  const tmp = useMemo(
    () => ({
      targetPos: new Vector3(),
      targetLook: new Vector3(),
      lookAt: new Vector3(),
      renderPos: new Vector3(),
    }),
    [],
  )
  // One-time swoop from a pulled-back pose into the overview after loading.
  const intro = useRef(0)
  const introFrom = useMemo(() => new Vector3(7.5, 5.5, 8), [])

  useFrame((state, delta) => {
    const st = useAppStore.getState()
    const el = scroll.el

    // --- click-to-fly: animate the scroll position toward the target stop
    if (st.flyTarget) {
      const index = SECTION_ORDER.indexOf(st.flyTarget)
      const maxTop = el.scrollHeight - el.clientHeight
      const targetTop = (index / SEGMENTS) * maxTop
      if (flying.current?.target !== st.flyTarget) {
        flying.current = { target: st.flyTarget, top: el.scrollTop }
      }
      if (reduced || Math.abs(flying.current.top - targetTop) < 2) {
        el.scrollTop = targetTop
        flying.current = null
        st.clearFly()
      } else {
        flying.current.top = MathUtils.damp(flying.current.top, targetTop, 3.5, delta)
        el.scrollTop = flying.current.top
      }
    } else {
      flying.current = null
    }

    const offset = MathUtils.clamp(scroll.offset, 0, 1)

    if (!st.hasScrolled && offset > 0.02) st.setHasScrolled()

    const nearest = Math.round(offset * SEGMENTS)
    if (st.nearestStop !== nearest) st.setNearestStop(nearest)

    // --- open/close panels as scroll arrives at / leaves a stop
    // (skipped mid-flight so panels don't flash while passing other stops)
    if (!st.flyTarget) {
      let section: PanelSection | null = null
      for (let i = 1; i <= SEGMENTS; i++) {
        if (Math.abs(offset - i / SEGMENTS) < SECTION_WINDOW) {
          section = SECTION_ORDER[i] as PanelSection
          break
        }
      }
      if (section) {
        if (st.activeSection !== section && st.dismissed !== section) st.openSection(section)
      } else {
        if (st.activeSection) st.closeAuto()
        if (st.dismissed) st.clearDismissed()
      }
    }

    // --- camera pose from scroll offset
    // Reduced motion: jump between stops instead of gliding.
    const t = reduced ? Math.round(offset * SEGMENTS) / SEGMENTS : offset
    curve.getPoint(t, tmp.targetPos)
    const segment = Math.min(SEGMENTS - 1, Math.floor(t * SEGMENTS))
    const local = smoothstep01(t * SEGMENTS - segment)
    const from = looks[segment]
    const to = looks[segment + 1]
    if (from && to) tmp.targetLook.lerpVectors(from, to, local)

    if (reduced) {
      pos.current.copy(tmp.targetPos)
      look.current.copy(tmp.targetLook)
      parallax.current.set(0, 0)
    } else {
      damp3(pos.current, tmp.targetPos, 5, delta)
      damp3(look.current, tmp.targetLook, 5, delta)
      parallax.current.x = MathUtils.damp(parallax.current.x, state.pointer.x, 3, delta)
      parallax.current.y = MathUtils.damp(parallax.current.y, state.pointer.y, 3, delta)
    }

    if (st.loaded) {
      intro.current = reduced ? 1 : MathUtils.damp(intro.current, 1, 1.4, delta)
    }
    tmp.renderPos.lerpVectors(introFrom, pos.current, smoothstep01(intro.current))
    camera.position.copy(tmp.renderPos)
    camera.lookAt(tmp.lookAt.copy(look.current))
    // Subtle mouse parallax: a few degrees on top of the scroll pose.
    camera.rotateY(-parallax.current.x * 0.035)
    camera.rotateX(parallax.current.y * 0.025)
  })
}
