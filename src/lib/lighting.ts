/**
 * Site-side lighting presets (the glbs contain no lights).
 * All values are lerped by `nightT` (0 = day, 1 = night) over ~1s.
 */
export interface LightPreset {
  backgroundColor: string
  ambientColor: string
  ambientIntensity: number
  keyColor: string
  keyIntensity: number
  fillColor: string
  fillIntensity: number
  lampColor: string
  lampIntensity: number
  bloomIntensity: number
  /** Multiplier applied to each emissive material's base intensity. */
  emissiveMul: number
  /** scene.environmentIntensity (realistic style only). */
  envIntensity: number
}

/**
 * The realistic PBR materials also receive the environment map, so the
 * analytic lights are scaled down to avoid overexposure; toon materials
 * need the full intensities to read flat and bright.
 */
export const REALISTIC_LIGHT_SCALE = 0.4

export const DAY: LightPreset = {
  backgroundColor: '#a9bcdf',
  ambientColor: '#dfe8ff',
  ambientIntensity: 0.85,
  keyColor: '#fff3e0',
  keyIntensity: 2.0,
  fillColor: '#cfe0ff',
  fillIntensity: 2.0,
  lampColor: '#ffb26b',
  lampIntensity: 0,
  bloomIntensity: 0.22,
  emissiveMul: 0.7,
  envIntensity: 0.75,
}

export const NIGHT: LightPreset = {
  backgroundColor: '#0a0f24',
  ambientColor: '#141c3f',
  ambientIntensity: 0.45,
  keyColor: '#26314f',
  keyIntensity: 0.2,
  fillColor: '#2b3763',
  fillIntensity: 0.5,
  lampColor: '#ffb26b',
  lampIntensity: 2.2,
  bloomIntensity: 0.6,
  emissiveMul: 1.6,
  envIntensity: 0.2,
}

/** Floor-lamp head position (from the spec; matches the lamp_bulb node). */
export const LAMP_POSITION: readonly [number, number, number] = [-1.7, 1.6, 0.85]

/**
 * Shared, imperatively-updated transition state. Lights.tsx writes nightT
 * each frame; Effects.tsx reads it to drive bloom without re-rendering React.
 */
export const lightingState = { nightT: 0 }
