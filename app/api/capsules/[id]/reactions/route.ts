import { NextResponse } from 'next/server'
import { z } from 'zod'
import { REACTION_KEYS } from '@/lib/capsules'
import { addReaction } from '@/lib/db/reactions'

export const dynamic = 'force-dynamic'

const bodySchema = z.object({ reaction: z.enum(REACTION_KEYS) })

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: 'Unknown capsule' }, { status: 404 })
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Unknown reaction' }, { status: 400 })
  }

  try {
    const reactions = await addReaction(id, parsed.data.reaction)
    return NextResponse.json({ reactions })
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23503') {
      return NextResponse.json({ error: 'Unknown capsule' }, { status: 404 })
    }
    throw error
  }
}
