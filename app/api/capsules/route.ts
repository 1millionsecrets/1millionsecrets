import { asc, count } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { capsules } from '@/lib/db/schema'
import {
  HANDLE_PATTERN,
  MAX_CAPSULES,
  TEASER_MAX,
  TIERS,
  isVaultUnlocked,
  sanitizeHandle,
  type Capsule,
} from '@/lib/capsules'

export const dynamic = 'force-dynamic'

type Row = typeof capsules.$inferSelect

function toPublic(row: Row, unlocked: boolean): Capsule {
  return {
    id: row.id,
    tier: row.tier as Capsule['tier'],
    category: row.category as Capsule['category'],
    platform: row.platform as Capsule['platform'],
    handle: row.handle,
    teaser: row.teaser,
    message: unlocked ? row.message : null,
    createdAt: row.createdAt.toISOString(),
  }
}

export async function GET() {
  const unlocked = isVaultUnlocked()
  const rows = await db.select().from(capsules).orderBy(asc(capsules.id))
  return NextResponse.json({
    capsules: rows.map((row) => toPublic(row, unlocked)),
    total: rows.length,
    unlocked,
  })
}

const sealSchema = z
  .object({
    tier: z.enum(['standard', 'vip']),
    category: z.enum(['confession', 'prediction', 'secret', 'letter']),
    platform: z.enum(['tiktok', 'instagram']),
    handle: z.string().transform(sanitizeHandle).pipe(z.string().regex(HANDLE_PATTERN, 'Invalid username')),
    teaser: z.string().trim().min(1, 'Teaser title is required').max(TEASER_MAX),
    message: z.string().trim().min(1, 'Secret message is required'),
  })
  .refine((data) => data.message.length <= TIERS[data.tier].maxChars, {
    message: 'Secret message is too long for this tier',
    path: ['message'],
  })

export async function POST(request: Request) {
  if (isVaultUnlocked()) {
    return NextResponse.json({ error: 'The vault has opened. Sealing is closed.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const parsed = sealSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const [{ value: total }] = await db.select({ value: count() }).from(capsules)
  if (total >= MAX_CAPSULES) {
    return NextResponse.json({ error: 'All 1,000,000 orbits are claimed.' }, { status: 409 })
  }

  const [row] = await db.insert(capsules).values(parsed.data).returning()
  return NextResponse.json({ capsule: toPublic(row, false) }, { status: 201 })
}
