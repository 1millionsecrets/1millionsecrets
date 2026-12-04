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
