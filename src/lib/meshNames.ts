import type { HotspotId, Style } from '@/types'

const REALISTIC_PREFIX = 'r_'

/**
 * Every object in the realistic glb has the same name as in the toon glb
 * with an `r_` prefix. ALL mesh-name lookups go through these two helpers
 * so the rest of the code is style-agnostic.
 */
export function meshName(base: string, style: Style): string {
  return style === 'realistic' ? REALISTIC_PREFIX + base : base
}

export function baseName(name: string): string {
  return name.startsWith(REALISTIC_PREFIX) ? name.slice(REALISTIC_PREFIX.length) : name
}

/** Meshes whose material glows; emissiveIntensity is scaled up at night. */
export const EMISSIVE_MESH_NAMES: readonly string[] = [
  'monitorL_screen',
  'monitorR_screen',
  'phone_screen',
  'led_strip',
  'neon_sign',
  'window_pane',
  'lamp_bulb',
]

/** Maps a mesh name (either glb) to the hotspot group it belongs to. */
export function hotspotFromMeshName(name: string): HotspotId | null {
  const n = baseName(name)
  if (n.startsWith('monitor')) return 'projects'
  if (n.startsWith('bookshelf') || n.startsWith('book_')) return 'about'
  if (n.startsWith('corkboard') || n.startsWith('cv_') || n.startsWith('pin_')) return 'resume'
  if (n === 'phone' || n === 'phone_screen') return 'contact'
  if (n.startsWith('cat_')) return 'cat'
  return null
}
