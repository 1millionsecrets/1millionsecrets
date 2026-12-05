'use client'

import { useNow } from '@/hooks/use-now'
import { UNLOCK_DATE } from '@/lib/capsules'

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

export function MasterCountdown() {
  const now = useNow(1000)
  const remaining = now == null ? null : UNLOCK_DATE.getTime() - now
  const p = remaining == null ? null : parts(remaining)
  const open = remaining != null && remaining <= 0

  return (
    <div className="flex flex-col items-start gap-0.5" aria-live="off">
      <span className="font-mono text-[9px] tracking-[0.2em] whitespace-nowrap text-muted-foreground uppercase sm:text-[10px]">
        {open ? 'Vault status' : 'Unlocks 01.01.2035 UTC'}
      </span>
      {open ? (
        <span className="font-mono text-sm font-semibold text-success">VAULT OPEN</span>
      ) : (
        <span className="flex items-baseline gap-1 font-mono text-sm font-semibold text-foreground tabular-nums sm:text-base">
          <span>{p ? p.d.toLocaleString('en-US') : '----'}</span>
          <span className="text-[10px] text-muted-foreground">D</span>
          <span>{p ? pad(p.h) : '--'}</span>
          <span className="text-primary">:</span>
          <span>{p ? pad(p.m) : '--'}</span>
          <span className="text-primary">:</span>
          <span>{p ? pad(p.s) : '--'}</span>
        </span>
      )}
    </div>
  )
}
