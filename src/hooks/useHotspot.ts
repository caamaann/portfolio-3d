import { useMemo } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import type { Group, Object3D } from 'three'
import { hotspotFromMeshName } from '@/lib/meshNames'
import { useAppStore } from '@/store/useAppStore'
import type { HotspotId } from '@/types'

/**
 * Pointer handlers for the room model. Works with both glbs because mesh
 * names are resolved through baseName() (the `r_` prefix rule).
 */
export function useHotspot(scene: Group) {
  // hotspot id -> all meshes of that group (for the hover outline)
  const groups = useMemo(() => {
    const map = new Map<HotspotId, Object3D[]>()
    scene.traverse((obj) => {
      if (!(obj as { isMesh?: boolean }).isMesh) return
      const id = hotspotFromMeshName(obj.name)
      if (!id) return
      const list = map.get(id) ?? []
      list.push(obj)
      map.set(id, list)
    })
    return map
  }, [scene])

  return useMemo(
    () => ({
      onPointerMove: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        const st = useAppStore.getState()
        if (!st.loaded) return
        const id = hotspotFromMeshName(e.object.name)
        if (id !== st.hovered) st.setHover(id, id ? (groups.get(id) ?? []) : [])
      },
      onPointerOut: () => {
        const st = useAppStore.getState()
        if (st.hovered) st.setHover(null, [])
      },
      onClick: (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        const st = useAppStore.getState()
        if (!st.loaded) return
        const id = hotspotFromMeshName(e.object.name)
        if (!id) return
        if (id === 'cat') {
          st.pokeCat()
          return
        }
        st.flyTo(id)
      },
    }),
    [groups],
  )
}
