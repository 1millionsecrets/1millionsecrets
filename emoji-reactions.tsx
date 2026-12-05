'use client'

import { useEffect, useState } from 'react'
import { REACTIONS, emptyReactions, type Reaction, type ReactionCounts } from '@/lib/capsules'
import { cn } from '@/lib/utils'

const STORAGE_KEY = '1ms-reacted'

function readReacted(): Record<string, Reaction[]> {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function EmojiReactions({
  capsuleId,
  reactions,
  vip,
  onChange,
}: {
  capsuleId: number
  reactions?: ReactionCounts
  vip: boolean
  onChange: (reactions: ReactionCounts) => void
}) {
  const [counts, setCounts] = useState<ReactionCounts>(reactions ?? emptyReactions())
  const [reacted, setReacted] = useState<Reaction[]>([])
  const [pending, setPending] = useState<Reaction | null>(null)

  useEffect(() => {
    setReacted(readReacted()[capsuleId] ?? [])
  }, [capsuleId])

  const remember = (next: Reaction[]) => {
    setReacted(next)
    try {
      const all = readReacted()
      all[capsuleId] = next
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    } catch {}
  }

  const react = async (key: Reaction) => {
    if (pending || reacted.includes(key)) return
    const previous = counts
    const optimistic = { ...counts, [key]: counts[key] + 1 }
    setPending(key)
    setCounts(optimistic)
    remember([...reacted, key])
    try {
      const res = await fetch(`/api/capsules/${capsuleId}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reaction: key }),
      })
      if (!res.ok) throw new Error('Reaction failed')
      const data = (await res.json()) as { reactions: ReactionCounts }
      setCounts(data.reactions)
      onChange(data.reactions)
    } catch {
      setCounts(previous)
      remember(reacted.filter((r) => r !== key))
    } finally {
      setPending(null)
    }
  }

  return (
    <div role="group" aria-label="React to this capsule" className="flex flex-wrap items-center gap-1.5">
      {REACTIONS.map(({ key, emoji, label }) => {
        const active = reacted.includes(key)
        return (
          <button
            key={key}
            type="button"
            onClick={() => react(key)}
            aria-pressed={active}
            aria-label={`${label}, ${counts[key]} ${counts[key] === 1 ? 'reaction' : 'reactions'}`}
            className={cn(
              'flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-sm transition active:scale-95',
              active
                ? vip
                  ? 'border-gold/70 bg-gold/20'
                  : 'border-primary/70 bg-primary/20'
                : 'border-foreground/15 bg-background/40 hover:border-foreground/40',
            )}
          >
            <span aria-hidden="true" className={cn('leading-none', pending === key && 'animate-bounce')}>
              {emoji}
            </span>
            <span className="font-mono text-[11px] font-semibold text-foreground tabular-nums">{counts[key]}</span>
          </button>
        )
      })}
    </div>
  )
}
