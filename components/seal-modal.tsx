'use client'

import { Loader2, Lock, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import {
  CATEGORIES,
  HANDLE_PATTERN,
  TEASER_MAX,
  TIERS,
  formatCapsuleId,
  sanitizeHandle,
  socialUrl,
  type Capsule,
  type Category,
  type Platform,
  type Tier,
} from '@/lib/capsules'
import { cn } from '@/lib/utils'
import { PlatformIcon } from './social-icons'

const fieldClass =
  'w-full rounded-xl border border-border bg-background/50 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'

export function SealModal({
  nextNumber,
  onClose,
  onSealed,
}: {
  nextNumber: number
  onClose: () => void
  onSealed: (capsule: Capsule) => void
}) {
  const ids = useId()
  const [tier, setTier] = useState<Tier>('standard')
  const [category, setCategory] = useState<Category>('secret')
  const [platform, setPlatform] = useState<Platform>('tiktok')
  const [handle, setHandle] = useState('')
  const [teaser, setTeaser] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const firstField = useRef<HTMLButtonElement>(null)

  const maxChars = TIERS[tier].maxChars
  const cleanHandle = sanitizeHandle(handle)
  const handleValid = HANDLE_PATTERN.test(cleanHandle)
  const tooLong = message.length > maxChars
  const vip = tier === 'vip'
  const canSubmit = handleValid && teaser.trim().length > 0 && message.trim().length > 0 && !tooLong && !submitting

  useEffect(() => {
    firstField.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/capsules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, category, platform, handle: cleanHandle, teaser, message }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not seal your secret')
      onSealed(data.capsule as Capsule)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not seal your secret')
      setSubmitting(false)
    }
  }

  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-background/60 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-title`}
        className="glass relative flex max-h-[92dvh] w-full max-w-lg animate-in flex-col overflow-hidden rounded-t-3xl duration-300 fade-in slide-in-from-bottom-10 sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 pt-5 pb-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] tracking-[0.3em] text-primary uppercase">
              {`Claiming ${formatCapsuleId(nextNumber)}`}
            </span>
            <h2 id={`${ids}-title`} className="font-sans text-xl font-bold text-foreground">
              Seal a Secret
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-5 overflow-y-auto px-5 py-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Capsule tier</legend>
            <div role="radiogroup" className="grid grid-cols-2 gap-2">
              {(['standard', 'vip'] as Tier[]).map((t, i) => {
                const active = tier === t
                const isVip = t === 'vip'
                return (
                  <button
                    key={t}
                    ref={i === 0 ? firstField : undefined}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTier(t)}
                    className={cn(
                      'flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition',
                      active && !isVip && 'border-primary bg-primary/15 shadow-[0_0_24px_-6px_var(--primary)]',
                      active && isVip && 'border-gold bg-gold/15 shadow-[0_0_24px_-6px_var(--gold)]',
                      !active && 'border-border bg-background/30 hover:border-foreground/30',
                    )}
                  >
                    <span className={cn('flex items-center gap-2 text-sm font-bold', isVip ? 'text-gold' : 'text-primary')}>
                      <span className={cn('size-2.5 rounded-full', isVip ? 'bg-gold' : 'bg-primary')} aria-hidden="true" />
                      {`${TIERS[t].label} ($${TIERS[t].price})`}
                    </span>
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {isVip
                        ? `${TIERS[t].maxChars.toLocaleString('en-US')} chars · Gold capsule · Core orbit`
                        : `${TIERS[t].maxChars} chars (~${TIERS[t].words} words) · Cyan capsule`}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${ids}-category`} className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Category
            </label>
            <select
              id={`${ids}-category`}
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className={cn(fieldClass, 'h-11')}
            >
              {(Object.keys(CATEGORIES) as Category[]).map((c) => (
                <option key={c} value={c} className="bg-background">
                  {CATEGORIES[c].label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${ids}-handle`} className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Social handle
            </label>
            <div className="flex gap-2">
              <div role="radiogroup" aria-label="Platform" className="flex shrink-0 rounded-xl border border-border bg-background/50 p-1">
                {(['tiktok', 'instagram'] as Platform[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={platform === p}
                    aria-label={p === 'tiktok' ? 'TikTok' : 'Instagram'}
                    onClick={() => setPlatform(p)}
                    className={cn(
                      'flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition',
                      platform === p ? 'bg-foreground/15 text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <PlatformIcon platform={p} className="size-4" />
                    <span className="hidden sm:inline">{p === 'tiktok' ? 'TikTok' : 'Instagram'}</span>
                  </button>
                ))}
              </div>
              <div className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">@</span>
                <input
                  id={`${ids}-handle`}
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="username"
                  autoComplete="off"
                  maxLength={31}
                  aria-invalid={handle.length > 0 && !handleValid}
                  aria-describedby={`${ids}-handle-hint`}
                  className={cn(fieldClass, 'h-11 pl-7')}
                />
              </div>
            </div>
            <p id={`${ids}-handle-hint`} className="truncate font-mono text-[11px] text-muted-foreground">
              {handle.length === 0
                ? 'Letters, numbers, periods, and underscores only.'
                : handleValid
                  ? socialUrl(platform, cleanHandle).replace('https://www.', '')
                  : 'Use letters, numbers, periods, and underscores (max 30).'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor={`${ids}-teaser`} className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Public teaser title
              </label>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{`${teaser.length}/${TEASER_MAX}`}</span>
            </div>
            <input
              id={`${ids}-teaser`}
              value={teaser}
              onChange={(e) => setTeaser(e.target.value.slice(0, TEASER_MAX))}
              placeholder="Visible in space right now"
              maxLength={TEASER_MAX}
              className={cn(fieldClass, 'h-11')}
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5 text-sm font-medium text-foreground">
            <Lock className="size-4 shrink-0 text-primary" aria-hidden="true" />
            Global Unlock Date: January 1, 2035
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor={`${ids}-message`} className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Secret message
              </label>
              <span
                className={cn('font-mono text-[11px] tabular-nums', tooLong ? 'font-bold text-destructive' : 'text-muted-foreground')}
                aria-live="polite"
              >
                {`${message.length.toLocaleString('en-US')}/${maxChars.toLocaleString('en-US')}`}
              </span>
            </div>
            <textarea
              id={`${ids}-message`}
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, TIERS.vip.maxChars))}
              rows={vip ? 7 : 4}
              placeholder="Encrypted until the whole vault opens."
              aria-invalid={tooLong}
              className={cn(fieldClass, 'resize-none py-3 leading-relaxed')}
            />
            {tooLong && (
              <p className="text-xs text-destructive">{`Standard capsules hold ${maxChars} characters. Shorten it or upgrade to VIP Gold.`}</p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className={cn(
              'flex h-12 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-bold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-40',
              vip
                ? 'bg-gold text-gold-foreground shadow-[0_0_30px_-4px_var(--gold)]'
                : 'bg-primary text-primary-foreground shadow-[0_0_30px_-4px_var(--primary)]',
            )}
          >
            {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Launching…' : `Seal & Launch ($${TIERS[tier].price})`}
          </button>
        </form>
      </section>
    </div>
  )
}
