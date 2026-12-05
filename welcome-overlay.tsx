'use client'

import { Plus, X } from 'lucide-react'
import { useEffect } from 'react'
import { formatCapsuleId, type Tier } from '@/lib/capsules'

export function WelcomeOverlay({
  nextNumber,
  onExplore,
  onSeal,
}: {
  nextNumber: number
  onExplore: () => void
  onSeal: (tier: Tier) => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onExplore()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExplore])

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby="welcome-title"
        className="glass pointer-events-auto relative flex w-full max-w-xl animate-in flex-col gap-5 rounded-3xl p-6 duration-700 fade-in slide-in-from-bottom-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onExplore}
          aria-label="Close welcome message"
          className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <p className="font-mono text-[10px] tracking-[0.3em] text-primary uppercase">Transmission received</p>
        <h1 id="welcome-title" className="font-sans text-2xl leading-tight font-bold text-balance text-foreground sm:text-3xl">
          1,000,000 SECRETS IN ORBIT. <span className="text-primary">ALL UNLOCK JANUARY 1, 2035.</span>
        </h1>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
          Seal your secret, confession, or prediction in deep space—encrypted until the entire vault opens to the
          world on Jan 1, 2035.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSeal('standard')}
            className="flex flex-col items-center justify-center gap-0.5 rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-[0_0_28px_-4px_var(--primary)] transition hover:brightness-110"
          >
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <Plus className="size-4" aria-hidden="true" />
              {`Seal ${formatCapsuleId(nextNumber)} — $3`}
            </span>
            <span className="text-xs font-medium opacity-80">Standard Cyan capsule · 300 characters</span>
          </button>
          <button
            type="button"
            onClick={() => onSeal('vip')}
            className="flex flex-col items-center justify-center gap-0.5 rounded-2xl bg-gold px-4 py-3 text-gold-foreground shadow-[0_0_28px_-4px_var(--gold)] transition hover:brightness-110"
          >
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <Plus className="size-4" aria-hidden="true" />
              {`Seal VIP ${formatCapsuleId(nextNumber)} — $6`}
            </span>
            <span className="text-xs font-medium opacity-80">VIP Gold capsule · 1,200 characters · Core orbit</span>
          </button>
          <button
            type="button"
            onClick={onExplore}
            className="h-11 rounded-full border border-border bg-foreground/5 px-5 text-sm font-semibold text-foreground transition hover:bg-foreground/10 sm:col-span-2"
          >
            Explore Galaxy
          </button>
        </div>
      </section>
    </div>
  )
}
