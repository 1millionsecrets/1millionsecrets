export const UNLOCK_DATE = new Date(Date.UTC(2035, 0, 1, 0, 0, 0))
export const MAX_CAPSULES = 1_000_000
export const TEASER_MAX = 60

export type Tier = 'standard' | 'vip'
export type Category = 'confession' | 'prediction' | 'secret' | 'letter'
export type Platform = 'tiktok' | 'instagram'
export type Filter = 'all' | Category | 'vip'

export interface Capsule {
  id: number
  tier: Tier
  category: Category
  platform: Platform
  handle: string
  teaser: string
  message: string | null
  createdAt: string
}

export interface CapsulesResponse {
  capsules: Capsule[]
  total: number
  unlocked: boolean
}

export const TIERS: Record<Tier, { label: string; price: number; maxChars: number; words: number }> = {
  standard: { label: 'Standard Cyan', price: 3, maxChars: 300, words: 50 },
  vip: { label: 'VIP Gold', price: 6, maxChars: 1200, words: 200 },
}

export const CATEGORIES: Record<Category, { label: string; plural: string }> = {
  confession: { label: 'Confession', plural: 'Confessions' },
  prediction: { label: 'Prediction', plural: 'Predictions' },
  secret: { label: 'Secret', plural: 'Secrets' },
  letter: { label: 'Letter to 2035', plural: 'Letters' },
}

export const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'confession', label: 'Confessions' },
  { value: 'prediction', label: 'Predictions' },
  { value: 'secret', label: 'Secrets' },
  { value: 'letter', label: 'Letters' },
  { value: 'vip', label: 'VIP Gold ($6)' },
]

export const HANDLE_PATTERN = /^[A-Za-z0-9._]{1,30}$/

export function formatCapsuleId(id: number) {
  return `#${String(id).padStart(6, '0')}`
}

export function sanitizeHandle(raw: string) {
  return raw.trim().replace(/^@+/, '')
}

export function socialUrl(platform: Platform, handle: string) {
  const safe = encodeURIComponent(handle)
  return platform === 'tiktok' ? `https://www.tiktok.com/@${safe}` : `https://www.instagram.com/${safe}/`
}

export function isVaultUnlocked(now: number = Date.now()) {
  return now >= UNLOCK_DATE.getTime()
}

export function matchesFilter(capsule: Capsule, filter: Filter) {
  if (filter === 'all') return true
  if (filter === 'vip') return capsule.tier === 'vip'
  return capsule.category === filter
}

export function findCapsule(query: string, capsules: Capsule[]) {
  const q = query.trim().toLowerCase()
  if (!q) return null
  const idMatch = q.match(/^#?0*(\d+)$/)
  if (idMatch) {
    const id = Number(idMatch[1])
    return capsules.find((c) => c.id === id) ?? null
  }
  if (q.startsWith('@')) {
    const handle = q.slice(1)
    return (
      capsules.find((c) => c.handle.toLowerCase() === handle) ??
      capsules.find((c) => c.handle.toLowerCase().includes(handle)) ??
      null
    )
  }
  return (
    capsules.find((c) => c.teaser.toLowerCase().includes(q)) ??
    capsules.find((c) => c.handle.toLowerCase().includes(q)) ??
    null
  )
}

function fract(n: number) {
  return n - Math.floor(n)
}

export function capsuleOrbit(id: number, tier: Tier) {
  const a = fract(id * 0.6180339887)
  const b = fract(id * 0.7548776662 + 0.31)
  const c = fract(id * 0.5698402910 + 0.77)
  const radius = tier === 'vip' ? 2.4 + a * 2.2 : 5.6 + a * 9.5
  return {
    radius,
    angle: id * 2.39996323,
    height: (b - 0.5) * (tier === 'vip' ? 0.9 : 1.8),
    speed: 0.22 / Math.pow(radius, 0.85),
    phase: c * Math.PI * 2,
    tilt: (c - 0.5) * 0.9,
  }
}
