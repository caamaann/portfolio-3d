import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import {
  DataTexture,
  Group,
  LoopRepeat,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  type Material,
  type Mesh,
  type Object3D,
} from 'three'
import { DRACO_PATH, MODEL_REALISTIC, MODEL_TOON } from '@/lib/constants'
import { getDecorTextures, remapDecorUVs } from '@/lib/decorTextures'
import { EMISSIVE_MESH_NAMES, baseName, meshName } from '@/lib/meshNames'
import { roomRegistry, type EmissiveEntry } from '@/lib/roomRegistry'
import { useAppStore } from '@/store/useAppStore'
import { useHotspot } from '@/hooks/useHotspot'
import type { Style } from '@/types'

useGLTF.preload(MODEL_TOON, DRACO_PATH)
useGLTF.preload(MODEL_REALISTIC, DRACO_PATH)

/** 4-step gradient map shared by every toon material (cel shading bands). */
let gradientMap: DataTexture | null = null
function getGradientMap(): DataTexture {
  if (!gradientMap) {
    gradientMap = new DataTexture(new Uint8Array([70, 130, 190, 255]), 4, 1, RedFormat)
    gradientMap.minFilter = NearestFilter
    gradientMap.magFilter = NearestFilter
    gradientMap.generateMipmaps = false
    gradientMap.needsUpdate = true
  }
  return gradientMap
}

function toToonMaterial(source: MeshStandardMaterial): MeshToonMaterial {
  const toon = new MeshToonMaterial({
    color: source.color.clone(),
    map: source.map,
    gradientMap: getGradientMap(),
    emissive: source.emissive.clone(),
    emissiveMap: source.emissiveMap,
    emissiveIntensity: source.emissiveIntensity,
    transparent: source.transparent,
    opacity: source.opacity,
    side: source.side,
  })
  toon.name = source.name
  return toon
}

/**
 * Flat decor surfaces get generated content textures (code editor and
 * portfolio mock on the monitors, CV + sticky notes on the corkboard,
 * poster art, chat UI on the phone, neon lettering). Materials are cloned
 * per mesh so shared materials elsewhere stay untouched.
 */
function applyDecorTextures(scene: Group): void {
  const decor = getDecorTextures()
  scene.traverse((obj) => {
    const mesh = obj as Mesh
    if (!(mesh as { isMesh?: boolean }).isMesh || mesh.userData.decorApplied) return
    const entry = decor.get(baseName(mesh.name))
    if (!entry) return
    remapDecorUVs(mesh.geometry)
    const source = mesh.material as MeshStandardMaterial | MeshToonMaterial
    const material = source.clone()
    material.map = entry.texture
    material.color.set('#ffffff')
    if (entry.emissive) {
      material.emissiveMap = entry.texture
      material.emissive.set('#ffffff')
    }
    mesh.material = material
    mesh.userData.decorApplied = true
  })
}

/** Walls/floor/glass only receive shadows; everything else also casts. */
const NO_CAST = /^(wall_|floor|baseboard_|rug|window_pane)/

function setupShadows(scene: Group): void {
  scene.traverse((obj) => {
    const mesh = obj as Mesh
    if (!(mesh as { isMesh?: boolean }).isMesh) return
    mesh.castShadow = !NO_CAST.test(baseName(mesh.name))
    mesh.receiveShadow = true
  })
}

export function Room() {
  const style = useAppStore((s) => s.style)
  return <RoomModel key={style} style={style} />
}

function RoomModel({ style }: { style: Style }) {
  const group = useRef<Group>(null)
  const { scene, animations } = useGLTF(
    style === 'toon' ? MODEL_TOON : MODEL_REALISTIC,
    DRACO_PATH,
  )
  const { actions } = useAnimations(animations, group)
  const handlers = useHotspot(scene)

  // Toon style: swap the glTF PBR materials for MeshToonMaterial (in place,
  // once — the cache makes toggling back to toon free). Shared materials
  // stay shared so the emissive registry keeps working.
  useMemo(() => {
    if (style === 'toon') {
      const cache = new Map<Material, MeshToonMaterial>()
      scene.traverse((obj) => {
        const mesh = obj as Mesh
        if (!(mesh as { isMesh?: boolean }).isMesh) return
        const material = mesh.material
        if (material instanceof MeshStandardMaterial) {
          let toon = cache.get(material)
          if (!toon) {
            toon = toToonMaterial(material)
            cache.set(material, toon)
          }
          mesh.material = toon
        }
      })
    }
    applyDecorTextures(scene)
    setupShadows(scene)
  }, [scene, style])

  // Play FanSpin (2s), ClockTick (10s), CatBreathe (5s) on loop. Each glb
  // carries its own copies of the clips, so mixer targets always resolve
  // in the active scene.
  useEffect(() => {
    const played = Object.values(actions).filter(
      (action): action is NonNullable<typeof action> => action !== null,
    )
    played.forEach((action) => action.reset().setLoop(LoopRepeat, Infinity).play())
    return () => played.forEach((action) => action.stop())
  }, [actions])

  // Register emissive materials so Lights.tsx can scale them day/night.
  useEffect(() => {
    const emissiveSet = new Set(EMISSIVE_MESH_NAMES)
    const seen = new Set<Material>()
    const entries: EmissiveEntry[] = []
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!(mesh as { isMesh?: boolean }).isMesh) return
      if (!emissiveSet.has(baseName(mesh.name))) return
      const material = mesh.material as Material & { emissiveIntensity?: number }
      if (typeof material.emissiveIntensity !== 'number' || seen.has(material)) return
      seen.add(material)
      const userData = material.userData as { baseEmissive?: number }
      userData.baseEmissive ??= material.emissiveIntensity
      entries.push({
        material: material as EmissiveEntry['material'],
        base: userData.baseEmissive,
        // A brightly glowing window at night reads wrong — it dims instead.
        nightScale: baseName(mesh.name) === 'window_pane' ? 0.35 : 1,
      })
    })
    roomRegistry.emissives = entries
    return () => {
      roomRegistry.emissives = []
    }
  }, [scene])

  // Easter egg: poking the cat wiggles it (CatBreathe animates cat_body's
  // scale, so the wiggle only touches rotations, which the mixer leaves alone).
  const catParts = useMemo(() => {
    const names = ['cat_body', 'cat_head', 'cat_ear_L', 'cat_ear_R', 'cat_tail']
    return names
      .map((n) => scene.getObjectByName(meshName(n, style)))
      .filter((p): p is Object3D => p !== undefined)
      .map((part) => ({ part, baseZ: part.rotation.z }))
  }, [scene, style])

  useFrame(() => {
    const elapsed = (performance.now() - useAppStore.getState().catPoke) / 1000
    if (elapsed < 0 || elapsed > 1.4) return
    const wiggle = Math.exp(-3.5 * elapsed) * Math.sin(elapsed * 18)
    for (const { part, baseZ } of catParts) part.rotation.z = baseZ + wiggle * 0.3
  })

  return (
    <group ref={group}>
      <primitive object={scene} {...handlers} />
    </group>
  )
}
