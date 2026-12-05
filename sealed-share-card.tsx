'use client'

import { Check, Copy, Lock, Orbit, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatCapsuleId, type Capsule } from '@/lib/capsules'
import { copyText, shareUrlFor } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { InstagramIcon, TikTokIcon } from './social-icons'

export function SealedShareCard({
  capsule,
  onClose,
  onView,
}: {
  capsule: Capsule
  onClose: () => void
  onView: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [url, setUrl] = useState('')
  const vip = capsule.tier === 'vip'

  useEffect(() => {
    setUrl(shareUrlFor(capsule.id))
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [capsule.id, onClose])

  const copy = async () => {
    if (await copyText(shareUrlFor(capsule.id))) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-background/50 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sealed-title"
        className={cn(
          'glass relative flex w-full max-w-md animate-in flex-col items-center gap-5 rounded-3xl p-6 text-center duration-500 fade-in zoom-in-95 sm:p-8',
          vip ? 'shadow-[0_0_80px_-20px_var(--gold)]' : 'shadow-[0_0_80px_-20px_var(--primary)]',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <span
          className={cn(
            'flex size-16 items-center justify-center rounded-full border-2',
            vip ? 'border-gold text-gold shadow-[0_0_36px_var(--gold)]' : 'border-primary text-primary shadow-[0_0_36px_var(--primary)]',
          )}
        >
          <Lock className="size-7" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <span className={cn('font-mono text-xs tracking-[0.3em]', vip ? 'text-gold' : 'text-primary')}>
            {`${formatCapsuleId(capsule.id)} · ${vip ? 'VIP GOLD' : 'STANDARD'}`}
          </span>
          <h2 id="sealed-title" className="font-sans text-3xl font-bold text-foreground">
            Sealed Until 2035!
          </h2>
          <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
            {`"${capsule.teaser}" is now in orbit. Share it so your followers can find it before the vault opens.`}
          </p>
        </div>

        <div className="flex w-full items-center gap-2 rounded-full border border-border bg-background/50 py-1 pr-1 pl-4">
          <span className="min-w-0 flex-1 truncate text-left font-mono text-xs text-muted-foreground">{url}</span>
          <button
            type="button"
            onClick={copy}
            className={cn(
              'flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition hover:brightness-110',
              vip ? 'bg-gold text-gold-foreground' : 'bg-primary text-primary-foreground',
            )}
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy Shareable Link'}
          </button>
        </div>
        <span className="sr-only" role="status">
          {copied ? 'Link copied to clipboard' : ''}
        </span>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Paste into your bio or story on</span>
          <TikTokIcon className="size-4 text-foreground" />
          <InstagramIcon className="size-4 text-foreground" />
        </div>

        <button
          type="button"
          onClick={onView}
          className="flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline"
        >
          <Orbit className="size-4" aria-hidden="true" />
          View my capsule in orbit
        </button>
      </section>
    </div>
  )
}
