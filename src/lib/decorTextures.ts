import { CanvasTexture, SRGBColorSpace, Vector3, type BufferGeometry } from 'three'
import { content } from '@/data/content'

/**
 * Runtime-generated textures for the flat decor surfaces (screens, corkboard
 * papers, posters, neon sign) so they show real content instead of a plain
 * color. Drawn once on a 2D canvas — no image assets, crisp at any DPI.
 */

export interface DecorEntry {
  texture: CanvasTexture
  /** Also use the texture as emissiveMap (glowing screens / neon). */
  emissive: boolean
}

/**
 * `turns` pre-rotates the drawn content by 90° clockwise steps — the glb's
 * plane UVs are not all oriented the same way, so each surface gets the
 * rotation that makes its content upright.
 */
function makeTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  turns = 0,
): CanvasTexture {
  const canvas = document.createElement('canvas')
  const rot = ((turns % 4) + 4) % 4
  const swap = rot % 2 === 1
  canvas.width = swap ? height : width
  canvas.height = swap ? width : height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.save()
    if (rot === 1) {
      ctx.translate(canvas.width, 0)
      ctx.rotate(Math.PI / 2)
    } else if (rot === 2) {
      ctx.translate(canvas.width, canvas.height)
      ctx.rotate(Math.PI)
    } else if (rot === 3) {
      ctx.translate(0, canvas.height)
      ctx.rotate(-Math.PI / 2)
    }
    draw(ctx, width, height)
    ctx.restore()
  }
  const texture = new CanvasTexture(canvas)
  // glTF UVs put v=0 at the image top, which matches an unflipped canvas.
  texture.flipY = false
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/**
 * The decor meshes are thin boxes whose Blender cube-unwrap UVs map each
 * face to a small sub-window of the texture. Re-project the UVs planarly
 * across the two largest local axes so the display face spans the full
 * canvas: u along the horizontal axis, v top-down (glTF convention).
 */
export function remapDecorUVs(geometry: BufferGeometry): void {
  if (geometry.userData.uvRemapped) return
  geometry.userData.uvRemapped = true
  geometry.computeBoundingBox()
  const box = geometry.boundingBox
  const position = geometry.attributes.position
  const uv = geometry.attributes.uv
  if (!box || !position || !uv) return
  const size = box.getSize(new Vector3())
  const dims = [size.x, size.y, size.z] as const
  const [a, b] = [0, 1, 2].sort((i, j) => (dims[j] ?? 0) - (dims[i] ?? 0)) as [number, number]
  // v runs along local Y when the surface is vertical, along Z when it lies flat
  let uAxis: number
  let vAxis: number
  if (a === 1) {
    vAxis = 1
    uAxis = b
  } else if (b === 1) {
    vAxis = 1
    uAxis = a
  } else {
    uAxis = 0
    vAxis = 2
  }
  const min = [box.min.x, box.min.y, box.min.z]
  const extent = [Math.max(dims[0], 1e-6), Math.max(dims[1], 1e-6), Math.max(dims[2], 1e-6)]
  const p = [0, 0, 0]
  for (let i = 0; i < position.count; i++) {
    p[0] = position.getX(i)
    p[1] = position.getY(i)
    p[2] = position.getZ(i)
    const u = ((p[uAxis] ?? 0) - (min[uAxis] ?? 0)) / (extent[uAxis] ?? 1)
    const vRaw = ((p[vAxis] ?? 0) - (min[vAxis] ?? 0)) / (extent[vAxis] ?? 1)
    // vertical surfaces: v=0 at the top (world up); flat surfaces: v=0 at far edge
    const v = vAxis === 1 ? 1 - vRaw : vRaw
    uv.setXY(i, u, v)
  }
  uv.needsUpdate = true
}

/* ---------- individual drawings ---------- */

const EDITOR_ROWS: readonly [indent: number, width: number, color: string][] = [
  [0, 90, '#c792ea'], [1, 150, '#82aaff'], [1, 120, '#c3e88d'], [2, 170, '#ffcb6b'],
  [2, 100, '#89ddff'], [1, 60, '#c792ea'], [0, 40, '#546e7a'], [0, 120, '#82aaff'],
  [1, 180, '#c3e88d'], [2, 140, '#f07178'], [2, 90, '#89ddff'], [1, 50, '#c792ea'],
]

function drawEditor(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#171728'
  ctx.fillRect(0, 0, w, h)
  // title bar
  ctx.fillStyle = '#0f0f1d'
  ctx.fillRect(0, 0, w, 34)
  for (const [i, color] of ['#ff5f57', '#febc2e', '#28c840'].entries()) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(22 + i * 22, 17, 6, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#8a8aa8'
  ctx.font = '13px monospace'
  ctx.fillText('room.tsx — portfolio-3d', 96, 22)
  // sidebar
  ctx.fillStyle = '#131322'
  ctx.fillRect(0, 34, 56, h - 34)
  // code lines
  EDITOR_ROWS.forEach(([indent, width, color], row) => {
    const y = 56 + row * 21
    ctx.fillStyle = '#3d3d5c'
    ctx.font = '12px monospace'
    ctx.fillText(String(row + 1), 20, y + 9)
    ctx.fillStyle = color
    ctx.globalAlpha = 0.9
    roundRect(ctx, 72 + indent * 26, y, width, 10, 5)
    ctx.globalAlpha = 1
  })
  // cursor
  ctx.fillStyle = '#c4b5fd'
  ctx.fillRect(72 + 26 + 54, 56 + 12 * 21, 8, 12)
}

function drawShowcase(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(0, 0, w, h)
  // browser chrome
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(0, 0, w, 36)
  ctx.fillStyle = '#0b1120'
  roundRect(ctx, 76, 8, w - 152, 20, 10)
  ctx.fillStyle = '#7c8db5'
  ctx.font = '12px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('salman.dev', w / 2, 22)
  ctx.textAlign = 'left'
  // hero
  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 30px sans-serif'
  ctx.fillText('SALMAN.DEV', 28, 84)
  ctx.fillStyle = '#8b5cf6'
  ctx.fillRect(28, 96, 92, 4)
  ctx.fillStyle = '#94a3b8'
  ctx.font = '13px sans-serif'
  ctx.fillText('frontend engineer — react · next.js', 28, 120)
  // project cards
  const titles = content.projects.map((p) => p.title.split('—')[0]?.trim() ?? p.title)
  const colors = ['#22d3ee', '#f472b6', '#a78bfa', '#34d399']
  for (let i = 0; i < 4; i++) {
    const x = 28 + (i % 2) * ((w - 72) / 2 + 16)
    const y = 142 + Math.floor(i / 2) * 78
    ctx.fillStyle = '#1e293b'
    roundRect(ctx, x, y, (w - 72) / 2, 64, 10)
    ctx.fillStyle = colors[i % colors.length] ?? '#a78bfa'
    roundRect(ctx, x + 12, y + 14, 26, 26, 6)
    ctx.fillStyle = '#e2e8f0'
    ctx.font = 'bold 12px sans-serif'
    ctx.fillText(titles[i % titles.length] ?? 'Project', x + 48, y + 26)
    ctx.fillStyle = '#64748b'
    roundRect(ctx, x + 48, y + 36, (w - 72) / 2 - 64, 6, 3)
  }
}

function drawPhone(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#101426'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#1c2237'
  ctx.fillRect(0, 0, w, 44)
  ctx.fillStyle = '#e2e8f0'
  ctx.font = 'bold 15px sans-serif'
  ctx.fillText('say hi!', 18, 28)
  const bubbles: [side: 0 | 1, width: number, text: string][] = [
    [0, 130, 'got a project?'],
    [1, 110, 'let’s talk :)'],
    [0, 96, 'email me →'],
  ]
  let y = 66
  for (const [side, bw, text] of bubbles) {
    ctx.fillStyle = side ? '#8b5cf6' : '#242c47'
    roundRect(ctx, side ? w - bw - 14 : 14, y, bw, 34, 14)
    ctx.fillStyle = '#f1f5f9'
    ctx.font = '13px sans-serif'
    ctx.fillText(text, (side ? w - bw - 14 : 14) + 14, y + 22)
    y += 46
  }
}

function drawCv(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#f4f1ea'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#1e293b'
  ctx.font = 'bold 20px sans-serif'
  ctx.fillText('CV', 22, 38)
  ctx.font = 'bold 13px sans-serif'
  ctx.fillText('Salman Al Hafizh', 22, 60)
  ctx.fillStyle = '#8b5cf6'
  ctx.fillRect(22, 70, 60, 3)
  ctx.fillStyle = '#9aa2b1'
  const rows = [92, 108, 124, 152, 168, 184, 212, 228]
  for (const [i, y] of rows.entries()) {
    roundRect(ctx, 22, y, w - 44 - (i % 3) * 26, 7, 3)
  }
}

function drawNote(text: string, base: string, ink: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number): void => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(0,0,0,0.06)'
    ctx.fillRect(0, 0, w, 12)
    ctx.fillStyle = ink
    ctx.font = 'bold 22px "Comic Sans MS", cursive, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(text, w / 2, h / 2 + 8)
  }
}

function drawPosterCode(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#312e81')
  grad.addColorStop(1, '#0f172a')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#a78bfa'
  ctx.font = `bold ${Math.round(h * 0.3)}px monospace`
  ctx.textAlign = 'center'
  ctx.fillText('</>', w / 2, h * 0.5)
  ctx.fillStyle = '#e0e7ff'
  ctx.font = `bold ${Math.round(h * 0.07)}px sans-serif`
  ctx.fillText('EAT · SLEEP', w / 2, h * 0.68)
  ctx.fillText('CODE · REPEAT', w / 2, h * 0.78)
}

function drawPosterSun(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#164e63')
  grad.addColorStop(0.7, '#0e7490')
  grad.addColorStop(1, '#155e75')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  // sun
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.arc(w / 2, h * 0.42, w * 0.22, 0, Math.PI * 2)
  ctx.fill()
  // mountains
  ctx.fillStyle = '#083344'
  ctx.beginPath()
  ctx.moveTo(0, h)
  ctx.lineTo(0, h * 0.72)
  ctx.lineTo(w * 0.32, h * 0.5)
  ctx.lineTo(w * 0.55, h * 0.74)
  ctx.lineTo(w * 0.78, h * 0.56)
  ctx.lineTo(w, h * 0.78)
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#a5f3fc'
  ctx.font = `bold ${Math.round(h * 0.06)}px sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText('GO OUTSIDE', w / 2, h * 0.9)
  ctx.font = `${Math.round(h * 0.04)}px sans-serif`
  ctx.fillText('(after this deploy)', w / 2, h * 0.95)
}

function drawNeon(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#140b1e'
  ctx.fillRect(0, 0, w, h)
  ctx.textAlign = 'center'
  ctx.font = `bold ${Math.round(h * 0.52)}px monospace`
  ctx.shadowColor = '#f0abfc'
  ctx.shadowBlur = 26
  ctx.fillStyle = '#f5d0fe'
  ctx.fillText('~/salman', w / 2, h * 0.66)
  ctx.shadowBlur = 0
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

/* ---------- registry: base mesh name -> texture ---------- */

let cache: Map<string, DecorEntry> | null = null

export function getDecorTextures(): Map<string, DecorEntry> {
  if (!cache) {
    cache = new Map<string, DecorEntry>([
      ['monitorL_screen', { texture: makeTexture(512, 330, drawEditor, 0), emissive: true }],
      ['monitorR_screen', { texture: makeTexture(512, 330, drawShowcase, 0), emissive: true }],
      ['phone_screen', { texture: makeTexture(224, 224, drawPhone, 0), emissive: true }],
      ['neon_sign', { texture: makeTexture(512, 160, drawNeon, 0), emissive: true }],
      ['cv_paper', { texture: makeTexture(256, 340, drawCv, 0), emissive: false }],
      ['cv_note1', { texture: makeTexture(128, 128, drawNote('hire', '#fde68a', '#7c2d12'), 0), emissive: false }],
      ['cv_note2', { texture: makeTexture(128, 128, drawNote('me :)', '#f9a8d4', '#831843'), 0), emissive: false }],
      ['poster_1_art', { texture: makeTexture(256, 384, drawPosterCode, 0), emissive: false }],
      ['poster_2', { texture: makeTexture(256, 256, drawPosterSun, 0), emissive: false }],
    ])
  }
  return cache
}
