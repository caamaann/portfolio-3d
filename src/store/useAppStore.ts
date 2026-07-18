import { create } from 'zustand'
import type { Object3D } from 'three'
import type { HotspotId, Mode, PanelSection, Quality, SectionId, Style } from '@/types'

interface AppState {
  /** Toon vs realistic glb (default toon). */
  style: Style
  mode: Mode
  quality: Quality
  /** True once all assets are loaded and the boot screen has finished. */
  loaded: boolean
  hasScrolled: boolean
  audioOn: boolean
  /** Panel currently open (null = free scrolling). */
  activeSection: PanelSection | null
  /**
   * Section the user explicitly closed while still parked at its stop —
   * prevents the scroll-window logic from instantly reopening it.
   */
  dismissed: PanelSection | null
  /** Camera fly request, consumed by the active camera rig. */
  flyTarget: SectionId | null
  hovered: HotspotId | null
  /** Meshes of the hovered hotspot group, fed to the Outline effect. */
  hoverObjects: Object3D[]
  toast: { id: number; message: string } | null
  /** Timestamp (performance.now()) of the last cat poke. */
  catPoke: number
  /** Index of the camera stop nearest to the current scroll offset. */
  nearestStop: number

  setStyle: (style: Style) => void
  toggleMode: () => void
  setQuality: (quality: Quality) => void
  setLoaded: () => void
  setHasScrolled: () => void
  toggleAudio: () => void
  openSection: (section: PanelSection) => void
  /** Close triggered by the user (Esc / close button) — remembers dismissal. */
  closeByUser: () => void
  /** Close triggered by scrolling away from the stop. */
  closeAuto: () => void
  clearDismissed: () => void
  flyTo: (section: SectionId) => void
  clearFly: () => void
  setHover: (id: HotspotId | null, objects: Object3D[]) => void
  showToast: (message: string) => void
  clearToast: () => void
  pokeCat: () => void
  setNearestStop: (index: number) => void
}

export const useAppStore = create<AppState>()((set, get) => ({
  style: 'toon',
  mode: 'day',
  quality: 'high',
  loaded: false,
  hasScrolled: false,
  audioOn: false,
  activeSection: null,
  dismissed: null,
  flyTarget: null,
  hovered: null,
  hoverObjects: [],
  toast: null,
  catPoke: -Infinity,
  nearestStop: 0,

  setStyle: (style) => set({ style }),
  toggleMode: () => set((s) => ({ mode: s.mode === 'day' ? 'night' : 'day' })),
  setQuality: (quality) => set({ quality }),
  setLoaded: () => set({ loaded: true }),
  setHasScrolled: () => set({ hasScrolled: true }),
  toggleAudio: () => set((s) => ({ audioOn: !s.audioOn })),

  openSection: (section) => set({ activeSection: section, dismissed: null }),
  closeByUser: () => set((s) => ({ activeSection: null, dismissed: s.activeSection })),
  closeAuto: () => set({ activeSection: null }),
  clearDismissed: () => set({ dismissed: null }),

  flyTo: (section) => set({ flyTarget: section, dismissed: null }),
  clearFly: () => set({ flyTarget: null }),

  setHover: (id, objects) => set({ hovered: id, hoverObjects: objects }),

  showToast: (message) => set({ toast: { id: Date.now(), message } }),
  clearToast: () => set({ toast: null }),
  pokeCat: () => {
    set({ catPoke: performance.now() })
    get().showToast('meow~')
  },
  setNearestStop: (index) => set({ nearestStop: index }),
}))

if (import.meta.env.DEV) {
  ;(window as unknown as { __appStore?: typeof useAppStore }).__appStore = useAppStore
}
