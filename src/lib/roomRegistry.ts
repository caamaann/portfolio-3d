import type { Material } from 'three'

export interface EmissiveEntry {
  material: Material & { emissiveIntensity: number }
  /** Intensity as authored in the glb — the day/night multiplier scales this. */
  base: number
  /** Extra scale applied to the night multiplier (the window pane dims at night). */
  nightScale: number
}

/**
 * Imperative bridge between the mounted Room (which owns the materials of the
 * active glb) and Lights.tsx (which scales emissives every frame during the
 * day/night transition) — avoids re-rendering React on every frame.
 */
export const roomRegistry: { emissives: EmissiveEntry[] } = {
  emissives: [],
}
