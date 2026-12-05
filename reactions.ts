import { REACTION_KEYS, emptyReactions, type Reaction, type ReactionCounts } from '@/lib/capsules'
import { pool } from './index'

let tableReady: Promise<unknown> | null = null

function ensureReactionsTable() {
  tableReady ??= pool
    .query(
      `CREATE TABLE IF NOT EXISTS capsule_reactions (
        capsule_id integer NOT NULL REFERENCES capsules(id) ON DELETE CASCADE,
        reaction text NOT NULL,
        count integer NOT NULL DEFAULT 0,
        PRIMARY KEY (capsule_id, reaction)
      )`,
    )
    .catch((error) => {
      tableReady = null
      throw error
    })
  return tableReady
}

function isReaction(value: string): value is Reaction {
  return (REACTION_KEYS as string[]).includes(value)
}

export async function getAllReactions(): Promise<Map<number, ReactionCounts>> {
  await ensureReactionsTable()
  const { rows } = await pool.query<{ capsule_id: number; reaction: string; count: number }>(
    'SELECT capsule_id, reaction, count FROM capsule_reactions',
  )
  const byCapsule = new Map<number, ReactionCounts>()
  for (const row of rows) {
    if (!isReaction(row.reaction)) continue
    const counts = byCapsule.get(row.capsule_id) ?? emptyReactions()
    counts[row.reaction] = row.count
    byCapsule.set(row.capsule_id, counts)
  }
  return byCapsule
}

export async function addReaction(capsuleId: number, reaction: Reaction): Promise<ReactionCounts> {
  await ensureReactionsTable()
  await pool.query(
    `INSERT INTO capsule_reactions (capsule_id, reaction, count) VALUES ($1, $2, 1)
     ON CONFLICT (capsule_id, reaction) DO UPDATE SET count = capsule_reactions.count + 1`,
    [capsuleId, reaction],
  )
  const { rows } = await pool.query<{ reaction: string; count: number }>(
    'SELECT reaction, count FROM capsule_reactions WHERE capsule_id = $1',
    [capsuleId],
  )
  const counts = emptyReactions()
  for (const row of rows) if (isReaction(row.reaction)) counts[row.reaction] = row.count
  return counts
}
