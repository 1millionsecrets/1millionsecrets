'use client'

import { Mail, ShieldAlert, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { NO_REFUND_POLICY } from '@/lib/capsules'

export const FOUNDER = {
  name: 'Faheem',
  email: 'fomissostudio@gmail.com',
  photo: '/images/founder-faheem.jpg',
}

export function FounderPolicyButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="absolute bottom-3 left-3 z-20 flex h-8 items-center gap-2 rounded-full border border-border bg-background/50 pr-3 pl-1 text-[11px] font-medium text-muted-foreground backdrop-blur transition hover:border-foreground/30 hover:text-foreground"
      >
        <Image
          src={FOUNDER.photo}
          alt=""
          width={24}
          height={24}
          className="size-6 rounded-full object-cover object-top"
        />
        Founder &amp; Policy
      </button>
      {open && <FounderPolicyModal onClose={() => setOpen(false)} />}
    </>
  )
}

function FounderPolicyModal({ onClose }: { onClose: () => void }) {
  const ids = useId()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/60 p-4 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-title`}
        className="glass relative flex w-full max-w-sm animate-in flex-col items-center gap-5 rounded-3xl p-6 text-center duration-300 fade-in zoom-in-95 sm:p-8"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <span className="font-mono text-[10px] tracking-[0.3em] text-primary uppercase">Founder &amp; Policy</span>

        <Image
          src={FOUNDER.photo}
          alt={`${FOUNDER.name}, founder of 1MILLIONSECRETS`}
          width={112}
          height={112}
          className="size-28 rounded-full border-2 border-primary object-cover object-top shadow-[0_0_40px_-6px_var(--primary)]"
        />

        <div className="flex flex-col gap-1">
          <h2 id={`${ids}-title`} className="font-sans text-2xl font-bold text-foreground">
            {FOUNDER.name}
          </h2>
          <span className="text-sm text-muted-foreground">Founder, 1MILLIONSECRETS</span>
        </div>

        <a
          href={`mailto:${FOUNDER.email}`}
          className="flex h-10 items-center gap-2 rounded-full border border-border bg-background/50 px-4 text-sm font-medium text-foreground transition hover:border-primary/60"
        >
          <Mail className="size-4 text-primary" aria-hidden="true" />
          {FOUNDER.email}
        </a>

        <div className="flex w-full items-start gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-left">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-gold uppercase">Refund policy</span>
            <p className="text-sm leading-relaxed text-foreground">{NO_REFUND_POLICY}</p>
          </div>
        </div>
      </section>
    </div>
  )
}
