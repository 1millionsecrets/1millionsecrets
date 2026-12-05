export const UNLOCK_DATE = new Date(Date.UTC(2035, 0, 1, 0, 0, 0))
export const MAX_CAPSULES = 1_000_000
export const TEASER_MAX = 60

export type Tier = 'standard' | 'vip'
export type Category = 'confession' | 'prediction' | 'secret' | 'letter'
export type Platform = 'tiktok' | 'instagram'
export type Filter = 'all' | Category | 'vip'

export type Reaction = 'fire' | 'shock' | 'heart' | 'laugh'
export type ReactionCounts = Record<Reaction, number>

export const REACTIONS: { key: Reaction; emoji: string; label: string }[] = [
  { key: 'fire', emoji: '🔥', label: 'Fire' },
  { key: 'shock', emoji: '😱', label: 'Shocked' },
  { key: 'heart', emoji: '❤️', label: 'Love' },
  { key: 'laugh', emoji: '😂', label: 'Laughing' },
]

export const REACTION_KEYS = REACTIONS.map((r) => r.key) as [Reaction, ...Reaction[]]

export function emptyReactions(): ReactionCounts {
  return { fire: 0, shock: 0, heart: 0, laugh: 0 }
}

export interface Capsule {
  id: number
  tier: Tier
  category: Category
  tiktokUrl: string | null
  instagramUrl: string | null
  teaser: string
  message: string | null
  createdAt: string
  reactions?: ReactionCounts
}

export const NO_REFUND_POLICY = 'All capsule purchases ($3 and $6) are permanent and non-refundable.'

export function formatSealedDate(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .toUpperCase()
}

export function socialRuleError(tier: Tier, tiktokUrl: string | null, instagramUrl: string | null) {
  if (tier === 'vip') {
    if (!tiktokUrl || !instagramUrl) return 'VIP Gold capsules need both your TikTok and Instagram profile links'
    return null
  }
  if (!tiktokUrl && !instagramUrl) return 'Add your TikTok or Instagram profile link'
  if (tiktokUrl && instagramUrl)
    return 'Standard capsules include 1 social link. Choose TikTok or Instagram, or upgrade to VIP Gold for both'
  return null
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

export const SOCIAL_URL_MAX = 200

export const PLATFORMS: Record<Platform, { label: string; host: string; example: string }> = {
  tiktok: { label: 'TikTok', host: 'tiktok.com', example: 'https://www.tiktok.com/@yourname' },
  instagram: { label: 'Instagram', host: 'instagram.com', example: 'https://www.instagram.com/yourname' },
}

export function formatCapsuleId(id: number) {
  return `#${String(id).padStart(6, '0')}`
}

export function normalizeSocialUrl(platform: Platform, raw: string): string | null {
  const value = raw.trim()
  if (!value || value.length > SOCIAL_URL_MAX) return null
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
  } catch {
    return null
  }
  const host = url.hostname.toLowerCase()
  const base = PLATFORMS[platform].host
  if (host !== base && !host.endsWith(`.${base}`)) return null
  if (url.username || url.password || url.port) return null
  const path = url.pathname.replace(/\/+$/, '')
  if (!path || !/^[\w@.\-/%]+$/.test(path)) return null
  return `https://${host}${path}`
}

export function socialLabel(url: string) {
  try {
    const { hostname, pathname } = new URL(url)
    if (/^(vm|vt)\./.test(hostname)) return 'TikTok profile'
    const segment = pathname.split('/').filter(Boolean)[0] ?? ''
    if (!segment) return hostname
    return segment.startsWith('@') ? segment : `@${segment}`
  } catch {
    return url
  }
}

export function capsuleSocials(capsule: Capsule) {
  const links: { platform: Platform; url: string; label: string }[] = []
  if (capsule.tiktokUrl) links.push({ platform: 'tiktok', url: capsule.tiktokUrl, label: socialLabel(capsule.tiktokUrl) })
  if (capsule.instagramUrl)
    links.push({ platform: 'instagram', url: capsule.instagramUrl, label: socialLabel(capsule.instagramUrl) })
  return links
}

function socialNames(capsule: Capsule) {
  return capsuleSocials(capsule).map((s) => s.label.replace(/^@/, '').toLowerCase())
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
      capsules.find((c) => socialNames(c).includes(handle)) ??
      capsules.find((c) => socialNames(c).some((n) => n.includes(handle))) ??
      null
    )
  }
  return (
    capsules.find((c) => c.teaser.toLowerCase().includes(q)) ??
    capsules.find((c) => socialNames(c).some((n) => n.includes(q))) ??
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
