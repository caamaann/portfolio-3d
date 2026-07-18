import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { CatmullRomCurve3, Vector3 } from 'three'
import { DRACO_PATH, LOOK_TARGETS, MODEL_TOON, SECTION_ORDER, stopNodeName } from '@/lib/constants'

export interface RoomPath {
  /** World position of each camera stop, in SECTION_ORDER. */
  stops: Vector3[]
  /** Smooth camera path through the stops; getPoint(i / 4) lands on stop i. */
  curve: CatmullRomCurve3
  /** LookAt target for each stop, in SECTION_ORDER. */
  looks: Vector3[]
}

/**
 * Camera stops are empty nodes in the glb. Transforms are identical in both
 * files, so they are always read from the toon file (which is preloaded).
 */
export function useRoomPath(): RoomPath {
  const { scene } = useGLTF(MODEL_TOON, DRACO_PATH)

  return useMemo(() => {
    const stops = SECTION_ORDER.map((section) => {
      const node = scene.getObjectByName(stopNodeName(section))
      if (!node) {
        console.warn(`Missing camera stop node: ${stopNodeName(section)}`)
        return new Vector3(3.2, 2.4, 3.4)
      }
      return node.getWorldPosition(new Vector3())
    })
    // CatmullRomCurve3.getPoint distributes the parameter uniformly across
    // segments, so t = i / (stops - 1) passes exactly through stop i.
    const curve = new CatmullRomCurve3(stops, false, 'centripetal', 0.5)
    const looks = SECTION_ORDER.map((section) => new Vector3(...LOOK_TARGETS[section]))
    return { stops, curve, looks }
  }, [scene])
}
