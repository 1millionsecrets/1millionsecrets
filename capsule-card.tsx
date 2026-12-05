'use client'

import { Check, Lock, LockOpen, Share2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  CATEGORIES,
  PLATFORMS,
  capsuleSocials,
  formatCapsuleId,
  formatSealedDate,
  type Capsule,
  type ReactionCounts,
} from '@/lib/capsules'
import { copyText, shareUrlFor } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { EmojiReactions } from './emoji-reactions'
import { PlatformIcon } from './social-icons'

const GLYPHS = 'ABCDEF0123456789#$%&@*+=<>/'

function cipherLines(id: number) {
  let seed = id * 9301 + 49297
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  return [34, 28, 31].map((len) => Array.from({ length: len }, () => GLYPHS[Math.floor(next() * GLYPHS.length)]).join(''))
}

export function CapsuleCard({
  capsule,
  onClose,
  onReactionsChange,
}: {
  capsule: Capsule
  onClose: () => void
  onReactionsChange: (id: number, reactions: ReactionCounts) => void
}) {
  const [copied, setCopied] = useState(false)
  const vip = capsule.tier === 'vip'
  const unlocked = capsule.message != null
  const lines = useMemo(() => cipherLines(capsule.id), [capsule.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const share = async () => {
    const ok = await copyText(shareUrlFor(capsule.id))
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-6">
      <article
        aria-label={`Capsule ${formatCapsuleId(capsule.id)}`}
        className={cn(
          'pointer-events-auto relative flex w-full max-w-3xl animate-in flex-col overflow-hidden rounded-[2rem] border duration-500 fade-in slide-in-from-bottom-8 sm:flex-row sm:rounded-full',
          vip ? 'border-gold/40 shadow-[0_0_60px_-10px_var(--gold)]' : 'border-primary/40 shadow-[0_0_60px_-10px_var(--primary)]',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close capsule"
          className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-full bg-background/50 text-muted-foreground backdrop-blur transition hover:text-foreground sm:top-1/2 sm:right-5 sm:-translate-y-1/2"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div
          className={cn(
            'flex flex-col justify-center gap-3 px-6 py-5 sm:w-[38%] sm:py-8 sm:pr-8 sm:pl-12',
            vip ? 'brushed-gold' : 'brushed-cyan',
          )}
        >
          <span className="font-mono text-[10px] tracking-[0.3em] text-foreground/70 uppercase">Capsule</span>
          <span className="font-mono text-3xl font-bold text-foreground tabular-nums sm:text-4xl">
            {formatCapsuleId(capsule.id)}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {capsuleSocials(capsule).map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex h-7 max-w-full items-center gap-1.5 rounded-full border border-foreground/20 bg-background/40 px-3 text-xs font-medium text-foreground transition hover:border-foreground/60"
              >
                <PlatformIcon platform={social.platform} className="size-3.5 shrink-0" />
                <span className="truncate">{social.label}</span>
                <span className="sr-only">{`on ${PLATFORMS[social.platform].label} (opens in new tab)`}</span>
              </a>
            ))}
            <span
              className={cn(
                'flex h-7 items-center rounded-full px-3 font-mono text-[10px] font-bold tracking-[0.2em]',
                vip ? 'bg-gold text-gold-foreground' : 'bg-primary text-primary-foreground',
              )}
            >
              {vip ? 'VIP GOLD · $6' : 'STANDARD · $3'}
            </span>
          </div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-foreground/80 uppercase">
            <span className="text-foreground/60">Sealed on </span>
            <time dateTime={capsule.createdAt} className="font-bold text-foreground">
              {formatSealedDate(capsule.createdAt)}
            </time>
          </p>
        </div>

        <div className="relative flex h-px items-center justify-center sm:h-auto sm:w-px" aria-hidden="false">
          <div className={cn('absolute inset-0', unlocked ? 'bg-success' : vip ? 'bg-gold' : 'bg-primary')} />
          <span
            className={cn(
              'relative z-10 flex size-11 items-center justify-center rounded-full border-2 bg-background',
              unlocked
                ? 'border-success text-success shadow-[0_0_24px_var(--success)]'
                : vip
                  ? 'border-gold text-gold shadow-[0_0_24px_var(--gold)]'
                  : 'border-primary text-primary shadow-[0_0_24px_var(--primary)]',
            )}
          >
            {unlocked ? <LockOpen className="size-5" aria-hidden="true" /> : <Lock className="size-5" aria-hidden="true" />}
            <span className="sr-only">{unlocked ? 'Unlocked' : 'Locked'}</span>
          </span>
        </div>

        <div
          className={cn(
            'flex flex-1 flex-col gap-3 px-6 py-5 backdrop-blur-xl sm:py-7 sm:pr-16 sm:pl-8',
            vip ? 'bg-gold/25' : 'bg-primary/25',
          )}
        >
          <span
            className={cn(
              'w-fit rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.2em] uppercase',
              vip ? 'border-gold/40 text-gold' : 'border-primary/40 text-primary',
            )}
          >
            {CATEGORIES[capsule.category].label}
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[9px] tracking-[0.3em] text-muted-foreground uppercase">Public teaser title</span>
            <h2 className="font-sans text-lg leading-snug font-bold text-balance break-words text-foreground sm:text-xl">
              {capsule.teaser}
            </h2>
          </div>

          {unlocked ? (
            <div className="flex flex-col gap-2">
              <p className="max-h-40 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
                {capsule.message}
              </p>
              <span className="w-fit rounded-full bg-success/15 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-success">
                UNLOCKED TO THE WORLD
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div aria-hidden="true" className="flex flex-col gap-1 font-mono text-xs text-foreground/60 blur-[3px] select-none">
                {lines.map((line, i) => (
                  <span key={i} className="truncate">
                    {line}
                  </span>
                ))}
              </div>
              <span className="sr-only">Message encrypted.</span>
              <span className="w-fit rounded-full bg-foreground/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-foreground">
                SEALED UNTIL JAN 1, 2035
              </span>
            </div>
          )}

          <EmojiReactions
            capsuleId={capsule.id}
            reactions={capsule.reactions}
            vip={vip}
            onChange={(reactions) => onReactionsChange(capsule.id, reactions)}
          />

          <button
            type="button"
            onClick={share}
            className={cn(
              'flex h-9 w-fit items-center gap-2 rounded-full px-4 text-xs font-bold transition hover:brightness-110',
              vip ? 'bg-gold text-gold-foreground' : 'bg-primary text-primary-foreground',
            )}
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
            {copied ? 'Link copied' : 'Share Link'}
          </button>
          <span className="sr-only" role="status">
            {copied ? 'Share link copied to clipboard' : ''}
          </span>
        </div>
      </article>
    </div>
  )
}
