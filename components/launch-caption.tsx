'use client'

import { useEffect, useState } from 'react'
import { formatCapsuleId, type Capsule } from '@/lib/capsules'
import { LAUNCH_CAPTIONS } from '@/lib/launch'
import { cn } from '@/lib/utils'

export function LaunchCaption({ capsule, onSkip }: { capsule: Capsule; onSkip: () => void }) {
  const [step, setStep] = useState(0)
  const vip = capsule.tier === 'vip'

  useEffect(() => {
    const timers = LAUNCH_CAPTIONS.slice(1).map((c, i) => window.setTimeout(() => setStep(i + 1), c.at * 1000))
    return () => timers.forEach(window.clearTimeout)
  }, [])

  const label = LAUNCH_CAPTIONS[step].label(formatCapsuleId(capsule.id))

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-10 z-20 flex flex-col items-center gap-4 px-6">
      <p
        key={step}
        role="status"
        aria-live="polite"
        className={cn(
          'animate-in fade-in slide-in-from-bottom-2 font-mono text-xs tracking-[0.35em] uppercase duration-500',
          vip ? 'text-gold' : 'text-primary',
        )}
      >
        {label}
      </p>
      <button
        type="button"
        onClick={onSkip}
        className="pointer-events-auto rounded-full border border-border/60 bg-background/40 px-4 py-1.5 font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase backdrop-blur transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        Skip
      </button>
    </div>
  )
}
