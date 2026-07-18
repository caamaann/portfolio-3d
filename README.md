# 3D Portfolio — interactive dev room

Scroll-driven 3D portfolio built with Vite + React 18 + TypeScript (strict), React Three Fiber, drei, postprocessing and zustand. The room is a Draco-compressed glTF exported from Blender in two styles (toon / realistic) that can be toggled live, with a day/night lighting toggle on top.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks (strict) + production build
```

## Edit your content

All portfolio text and links live in **`src/data/content.ts`** — projects, bio, skills, experience, contact links, section titles. It's strongly typed; edit only that file.

Optional assets you can drop in:

- `public/cv.pdf` — served by the "Download CV" button in the Resume panel.
- `public/audio/lofi.mp3` — ambient audio loop (the toggle stays disabled until a file exists; audio is muted by default).

## How it's put together

- `src/components/canvas/` — Scene (Canvas), Room (glb + toon material conversion + animations), CameraRig (desktop scroll path), MobileRig (OrbitControls fallback), Lights (day/night presets, damped), Effects (Bloom + hover Outline + ACES for realistic).
- `src/components/ui/` — Overlay chrome, slide-in SectionPanel with lazy-loaded Projects/About/Resume/Contact, terminal-style LoadingScreen, Toggles, ScrollHint, MobileNav.
- `src/hooks/` — useScrollCamera (curve + lookAt interpolation + parallax + click-to-fly), useRoomPath (camera stops from the glb), useHotspot (mesh→section mapping), useReducedMotion, useIsMobile.
- `src/lib/meshNames.ts` — the `r_` prefix rule: every mesh lookup goes through `meshName()`/`baseName()` so both glbs work with the same code.
- Models are served from `public/models/`, the Draco decoder from `public/draco/` (self-hosted, no CDN).

Camera stops (`stop_overview` … `stop_contact`) are empty nodes inside the glb; scrolling moves the camera along a Catmull-Rom curve through them. Clicking a hotspot animates the scroll position itself, so scroll stays the single source of truth. Below 768px the site switches to OrbitControls + a bottom nav.
