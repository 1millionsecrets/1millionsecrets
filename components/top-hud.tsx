'use client'

import { Dices, LockKeyhole, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { FILTERS, MAX_CAPSULES, type Filter, type Tier } from '@/lib/capsules'
import { cn } from '@/lib/utils'
import { MasterCountdown } from './master-countdown'

export function TopHud({
  total,
  filter,
  onFilterChange,
  onSeal,
  onSearch,
  onRandomWarp,
}: {
  total: number
  filter: Filter
  onFilterChange: (filter: Filter) => void
  onSeal: (tier: Tier) => void
  onSearch: (query: string) => boolean
  onRandomWarp: () => boolean
}) {
  const [query, setQuery] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [empty, setEmpty] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setEmpty(false)
    setNotFound(!onSearch(query))
  }

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2 p-2 sm:p-3">
      <div className="glass pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-3 py-2 sm:rounded-full sm:px-5">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full border border-primary/40 bg-primary/10 shadow-[0_0_18px_var(--primary)]">
            <LockKeyhole className="size-4 text-primary" aria-hidden="true" />
          </span>
          <span className="font-sans text-sm font-bold tracking-[0.12em] text-foreground sm:text-base">
            1MILLION<span className="text-primary">SECRETS</span>
          </span>
        </div>

        <div className="order-3 flex w-full items-center justify-between gap-4 sm:order-none sm:w-auto sm:justify-start">
          <div className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.25em] text-muted-foreground uppercase sm:text-[10px]">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              Live
            </span>
            <span className="font-mono text-xs font-semibold whitespace-nowrap text-foreground uppercase tabular-nums sm:text-base">
              {total.toLocaleString('en-US')}
              <span className="text-muted-foreground">{` / ${MAX_CAPSULES.toLocaleString('en-US')} sealed`}</span>
            </span>
          </div>
          <div className="h-8 w-px bg-border" aria-hidden="true" />
          <MasterCountdown />
        </div>

        <form onSubmit={submit} role="search" className="order-4 flex min-w-0 flex-1 flex-col gap-1 sm:order-none sm:min-w-56">
          <label htmlFor="capsule-search" className="sr-only">
            Search by @username, capsule number, or teaser title
          </label>
          <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="capsule-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setNotFound(false)
              }}
              placeholder="@username, #000001, or teaser"
              className="h-9 w-full rounded-full border border-border bg-background/40 pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setNotFound(false)
              setEmpty(!onRandomWarp())
            }}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 text-xs font-semibold tracking-wide whitespace-nowrap text-primary transition hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none"
          >
            <Dices className="size-4" aria-hidden="true" />
            <span>Random Warp</span>
          </button>
          </div>
          {notFound && (
            <p role="status" className="px-3 text-xs text-muted-foreground">
              No sealed capsule matches that search yet.
            </p>
          )}
          {empty && (
            <p role="status" className="px-3 text-xs text-muted-foreground">
              No capsules in orbit yet — seal the first one.
            </p>
          )}
        </form>

        <div className="order-2 flex w-full gap-2 sm:order-none sm:w-auto">
          <button
            type="button"
            onClick={() => onSeal('standard')}
            className="flex h-10 flex-1 flex-col items-center justify-center rounded-full bg-primary px-4 leading-none text-primary-foreground shadow-[0_0_24px_-4px_var(--primary)] transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:flex-none"
          >
            <span className="flex items-center gap-1 text-xs font-bold tracking-wider">
              <Plus className="size-3.5" aria-hidden="true" />
              SEAL SECRET $3
            </span>
            <span className="mt-0.5 text-[10px] font-medium opacity-80">Standard Cyan · 300 chars</span>
          </button>
          <button
            type="button"
            onClick={() => onSeal('vip')}
            className="flex h-10 flex-1 flex-col items-center justify-center rounded-full bg-gold px-4 leading-none text-gold-foreground shadow-[0_0_24px_-4px_var(--gold)] transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:flex-none"
          >
            <span className="flex items-center gap-1 text-xs font-bold tracking-wider">
              <Plus className="size-3.5" aria-hidden="true" />
              SEAL VIP $6
            </span>
            <span className="mt-0.5 text-[10px] font-medium opacity-80">VIP Gold · 1,200 chars</span>
          </button>
        </div>
      </div>

      <nav aria-label="Capsule categories" className="pointer-events-auto -mx-2 overflow-x-auto px-2 sm:-mx-3 sm:px-3 [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-2">
          {FILTERS.map((f) => {
            const active = f.value === filter
            const vip = f.value === 'vip'
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange(f.value)}
                className={cn(
                  'glass h-8 shrink-0 rounded-full px-4 text-xs font-semibold tracking-wide whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none',
                  active && !vip && 'border-primary/70 bg-primary/20 text-primary',
                  active && vip && 'border-gold/70 bg-gold/20 text-gold',
                  !active && vip && 'text-gold/90 hover:text-gold',
                  !active && !vip && 'text-muted-foreground hover:text-foreground',
                )}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
