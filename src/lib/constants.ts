import type { HotspotId, PanelSection, SectionId } from '@/types'

export const MODEL_TOON = '/models/room_toon.glb'
export const MODEL_REALISTIC = '/models/room_realistic.glb'
export const DRACO_PATH = '/draco/'

/** Order of the camera stops along the scroll path. */
export const SECTION_ORDER: readonly SectionId[] = [
  'overview',
  'projects',
  'about',
  'resume',
  'contact',
]

export const PANEL_SECTIONS: readonly PanelSection[] = [
  'projects',
  'about',
  'resume',
  'contact',
]

/** Empty nodes in the glb marking each camera stop (toon names). */
export const stopNodeName = (section: SectionId): string => `stop_${section}`

/** Where the camera looks at each stop (three.js world coords, from the spec). */
export const LOOK_TARGETS: Record<SectionId, readonly [number, number, number]> = {
  overview: [0, 1.1, 0],
  projects: [0.2, 1.1, -1.75],
  about: [-1.7, 1.1, -1.15],
  resume: [-1.25, 1.85, -1.95],
  contact: [0.98, 0.8, -1.42],
}

/** Scroll-offset half-window around a stop that counts as "arrived". */
export const SECTION_WINDOW = 0.06

/** Below this width the site switches to OrbitControls + bottom nav. */
export const MOBILE_BREAKPOINT = 768

/** Floating chip shown next to a hovered hotspot group. */
export const HOTSPOT_LABELS: Record<HotspotId, string> = {
  projects: 'View projects',
  about: 'About me & skills',
  resume: 'My resume',
  contact: 'Get in touch',
  cat: 'Pet the cat',
}

/** Dot-nav / section names in stop order. */
export const SECTION_NAMES: Record<SectionId, string> = {
  overview: 'Overview',
  projects: 'Projects',
  about: 'About',
  resume: 'Resume',
  contact: 'Contact',
}
