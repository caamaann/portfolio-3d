import { useEffect, useMemo, type CSSProperties } from 'react'
import { Html } from '@react-three/drei'
import { BackSide, Box3, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { HOTSPOT_LABELS } from '@/lib/constants'
import { useAppStore } from '@/store/useAppStore'

/**
 * Hover highlight for hotspot groups: an inverted-hull outline (same
 * technique as drei's <Outlines>) added around every mesh of the hovered
 * group. Deterministic and cheap — one extra draw per highlighted mesh.
 */
const chipStyle: CSSProperties = {
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  padding: '7px 14px',
  borderRadius: 999,
  background: 'rgba(15, 23, 42, 0.85)',
  border: '1px solid #8b5cf6',
  boxShadow: '0 0 10px rgba(139, 92, 246, 0.45)',
  backdropFilter: 'blur(8px)',
  color: '#f8fafc',
  fontFamily: "'Inter', sans-serif",
  fontSize: 13,
  fontWeight: 500,
}

export function HoverOutline() {
  const hoverObjects = useAppStore((s) => s.hoverObjects)
  const hovered = useAppStore((s) => s.hovered)

  const hullMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#a78bfa',
        side: BackSide,
        toneMapped: false,
      }),
    [],
  )

  useEffect(() => {
    const hulls: Mesh[] = []
    for (const obj of hoverObjects) {
      const mesh = obj as Mesh
      if (!mesh.isMesh) continue
      const hull = new Mesh(mesh.geometry, hullMaterial)
      hull.scale.setScalar(1.045)
      hull.raycast = () => {} // never block pointer raycasts
      mesh.add(hull)
      hulls.push(hull)
    }
    return () => {
      hulls.forEach((hull) => hull.parent?.remove(hull))
    }
  }, [hoverObjects, hullMaterial])

  // Label chip floating just above the hovered group.
  const anchor = useMemo(() => {
    if (hoverObjects.length === 0) return null
    const box = new Box3()
    for (const obj of hoverObjects) box.expandByObject(obj)
    const center = box.getCenter(new Vector3())
    return [center.x, box.max.y + 0.16, center.z] as const
  }, [hoverObjects])

  if (!anchor || !hovered) return null
  return (
    <Html position={[anchor[0], anchor[1], anchor[2]]} center zIndexRange={[5, 0]}>
      <div style={chipStyle}>{HOTSPOT_LABELS[hovered]}</div>
    </Html>
  )
}
