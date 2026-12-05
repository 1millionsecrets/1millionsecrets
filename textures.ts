import * as THREE from 'three'

let glow: THREE.CanvasTexture | null = null
let nebula: THREE.CanvasTexture | null = null
let brushed: THREE.CanvasTexture | null = null

export function getGlowTexture() {
  if (glow) return glow
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.2, 'rgba(255,255,255,0.65)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.15)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  glow = new THREE.CanvasTexture(canvas)
  glow.colorSpace = THREE.SRGBColorSpace
  return glow
}

export function getNebulaTexture() {
  if (nebula) return nebula
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 70; i++) {
    const angle = rand() * Math.PI * 2
    const dist = Math.pow(rand(), 1.5) * size * 0.3
    const x = size / 2 + Math.cos(angle) * dist
    const y = size / 2 + Math.sin(angle) * dist
    const r = size * (0.08 + rand() * 0.2)
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(255,255,255,${0.05 + rand() * 0.08})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  nebula = new THREE.CanvasTexture(canvas)
  nebula.colorSpace = THREE.SRGBColorSpace
  return nebula
}

let armHaze: THREE.CanvasTexture | null = null
let flare: THREE.CanvasTexture | null = null

export const GALAXY_RADIUS = 34
export const GALAXY_ARMS = 2
export const GALAXY_SPIN = 0.24

function seeded(start: number) {
  let seed = start
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function getArmHazeTexture() {
  if (armHaze) return armHaze
  const size = 1024
  const world = GALAXY_RADIUS * 2.3
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const rand = seeded(11)
  const toPx = (v: number) => (v / world + 0.5) * size
  ctx.globalCompositeOperation = 'lighter'

  const bulge = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size * 0.14)
  bulge.addColorStop(0, 'rgba(235,225,255,0.55)')
  bulge.addColorStop(0.4, 'rgba(170,140,255,0.22)')
  bulge.addColorStop(1, 'rgba(120,80,220,0)')
  ctx.fillStyle = bulge
  ctx.fillRect(0, 0, size, size)

  for (let arm = 0; arm < GALAXY_ARMS; arm++) {
    const branch = (arm / GALAXY_ARMS) * Math.PI * 2
    for (let r = 1.2; r < GALAXY_RADIUS; r += 0.22) {
      const t = r / GALAXY_RADIUS
      const theta = branch + r * GALAXY_SPIN + (rand() - 0.5) * 0.18
      const x = toPx(Math.cos(theta) * r)
      const y = toPx(Math.sin(theta) * r)
      const blob = ((1.4 + r * 0.16) / world) * size * (0.7 + rand() * 0.6)
      const cyanMix = Math.min(1, Math.max(0, (t - 0.3) / 0.45))
      const pr = Math.round(168 * (1 - cyanMix) + 34 * cyanMix)
      const pg = Math.round(85 * (1 - cyanMix) + 211 * cyanMix)
      const pb = Math.round(247 * (1 - cyanMix) + 238 * cyanMix)
      const alpha = (0.08 + rand() * 0.05) * (1 - t * 0.55)
      const g = ctx.createRadialGradient(x, y, 0, x, y, blob)
      g.addColorStop(0, `rgba(${pr},${pg},${pb},${alpha})`)
      g.addColorStop(1, `rgba(${pr},${pg},${pb},0)`)
      ctx.fillStyle = g
      ctx.fillRect(x - blob, y - blob, blob * 2, blob * 2)

      if (rand() < 0.16) {
        const kx = x + (rand() - 0.5) * blob
        const ky = y + (rand() - 0.5) * blob
        const kr = blob * 0.35
        const k = ctx.createRadialGradient(kx, ky, 0, kx, ky, kr)
        k.addColorStop(0, 'rgba(244,171,252,0.22)')
        k.addColorStop(1, 'rgba(244,171,252,0)')
        ctx.fillStyle = k
        ctx.fillRect(kx - kr, ky - kr, kr * 2, kr * 2)
      }
    }
  }

  armHaze = new THREE.CanvasTexture(canvas)
  armHaze.colorSpace = THREE.SRGBColorSpace
  return armHaze
}

export function getFlareTexture() {
  if (flare) return flare
  const size = 128
  const c = size / 2
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const core = ctx.createRadialGradient(c, c, 0, c, c, c * 0.35)
  core.addColorStop(0, 'rgba(255,255,255,1)')
  core.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = core
  ctx.fillRect(0, 0, size, size)
  for (const [w, h] of [
    [size, 3],
    [3, size],
  ]) {
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, 'rgba(255,255,255,0.9)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(c - w / 2, c - h / 2, w, h)
  }
  flare = new THREE.CanvasTexture(canvas)
  flare.colorSpace = THREE.SRGBColorSpace
  return flare
}

const scrollTextures: Partial<Record<'standard' | 'vip', THREE.CanvasTexture>> = {}
let lockTexture: THREE.CanvasTexture | null = null

export function getScrollTexture(tier: 'standard' | 'vip') {
  const cached = scrollTextures[tier]
  if (cached) return cached
  const w = 256
  const h = 384
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const accent = tier === 'vip' ? '255,197,61' : '46,230,255'
  const paper = ctx.createLinearGradient(0, 0, w, h)
  paper.addColorStop(0, '#f6efdc')
  paper.addColorStop(1, '#e4d6b4')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = `rgba(${accent},0.9)`
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, w - 20, h - 20)
  const rand = seeded(tier === 'vip' ? 5 : 9)
  for (let y = 48; y < h - 36; y += 22) {
    let x = 28
    while (x < w - 40) {
      const len = 8 + rand() * 30
      ctx.fillStyle = `rgba(${accent},${0.55 + rand() * 0.4})`
      ctx.fillRect(x, y, len, 7)
      x += len + 6
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  scrollTextures[tier] = tex
  return tex
}

export function getLockTexture() {
  if (lockTexture) return lockTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.strokeStyle = '#ffffff'
  ctx.fillStyle = '#ffffff'
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.arc(64, 56, 22, Math.PI, 0)
  ctx.lineTo(86, 64)
  ctx.moveTo(42, 64)
  ctx.lineTo(42, 56)
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(30, 62, 68, 50, 10)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(64, 84, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(61, 86, 6, 14)
  lockTexture = new THREE.CanvasTexture(canvas)
  lockTexture.colorSpace = THREE.SRGBColorSpace
  return lockTexture
}

export function getBrushedTexture() {
  if (brushed) return brushed
  const w = 256
  const h = 64
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#7a7f8c'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * h
    const shade = 90 + Math.floor(Math.random() * 90)
    ctx.strokeStyle = `rgba(${shade},${shade},${shade + 8},${0.15 + Math.random() * 0.35})`
    ctx.lineWidth = Math.random() * 0.9 + 0.2
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y + (Math.random() - 0.5) * 0.6)
    ctx.stroke()
  }
  brushed = new THREE.CanvasTexture(canvas)
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping
  brushed.colorSpace = THREE.SRGBColorSpace
  return brushed
}
