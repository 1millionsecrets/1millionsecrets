'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import useSWR from 'swr'
import { findCapsule, matchesFilter, type Capsule, type CapsulesResponse, type Filter, type Tier } from '@/lib/capsules'
import { CapsuleCard } from './capsule-card'
import { SealModal } from './seal-modal'
import { SealedShareCard } from './sealed-share-card'
import { TopHud } from './top-hud'
import { WelcomeOverlay } from './welcome-overlay'

const GalaxyScene = dynamic(() => import('./galaxy-scene'), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center">
      <span className="font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">Calibrating orbit…</span>
    </div>
  ),
})

const fetcher = async (url: string): Promise<CapsulesResponse> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to load capsules')
  return res.json()
}

export function SecretsApp({ initialSecretId }: { initialSecretId: number | null }) {
  const { data, mutate } = useSWR('/api/capsules', fetcher, { refreshInterval: 20000 })
  const capsules = useMemo(() => data?.capsules ?? [], [data])
  const total = data?.total ?? 0
  const nextNumber = capsules.reduce((max, c) => Math.max(max, c.id), 0) + 1

  const [welcomeOpen, setWelcomeOpen] = useState(initialSecretId == null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTier, setModalTier] = useState<Tier>('standard')
  const [filter, setFilter] = useState<Filter>('all')
  const [focusId, setFocusId] = useState<number | null>(null)
  const [sealed, setSealed] = useState<Capsule | null>(null)
  const [newIds, setNewIds] = useState<Set<number>>(() => new Set())
  const deepLinkHandled = useRef(false)

  useEffect(() => {
    if (deepLinkHandled.current || !data || initialSecretId == null) return
    deepLinkHandled.current = true
    if (data.capsules.some((c) => c.id === initialSecretId)) setFocusId(initialSecretId)
  }, [data, initialSecretId])

  const visible = useMemo(() => capsules.filter((c) => matchesFilter(c, filter)), [capsules, filter])
  const focused = focusId != null ? capsules.find((c) => c.id === focusId) ?? null : null

  const openModal = useCallback((tier: Tier) => {
    setWelcomeOpen(false)
    setFocusId(null)
    setModalTier(tier)
    setModalOpen(true)
  }, [])
  const closeWelcome = useCallback(() => setWelcomeOpen(false), [])
  const closeModal = useCallback(() => setModalOpen(false), [])
  const closeCard = useCallback(() => setFocusId(null), [])
  const closeSealed = useCallback(() => setSealed(null), [])

  const select = useCallback((id: number) => {
    setWelcomeOpen(false)
    setFocusId(id)
  }, [])

  const search = useCallback(
    (query: string) => {
      const match = findCapsule(query, capsules)
      if (!match) return false
      if (!matchesFilter(match, filter)) setFilter('all')
      select(match.id)
      return true
    },
    [capsules, filter, select],
  )

  const handleSealed = useCallback(
    (capsule: Capsule) => {
      setModalOpen(false)
      setFilter('all')
      setNewIds((prev) => new Set(prev).add(capsule.id))
      mutate(
        (current) => ({
          capsules: [...(current?.capsules ?? []), capsule],
          total: (current?.total ?? 0) + 1,
          unlocked: current?.unlocked ?? false,
        }),
        { revalidate: true },
      )
      setSealed(capsule)
    },
    [mutate],
  )

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      <h1 className="sr-only">1MILLIONSECRETS — a vault of secrets orbiting until January 1, 2035</h1>
      <div className="absolute inset-0">
        <GalaxyScene capsules={visible} focusId={focusId} newIds={newIds} nextNumber={nextNumber} onSelect={select} />
      </div>

      <TopHud total={total} filter={filter} onFilterChange={setFilter} onSeal={openModal} onSearch={search} />

      {welcomeOpen && !focused && !modalOpen && (
        <WelcomeOverlay nextNumber={nextNumber} onExplore={closeWelcome} onSeal={openModal} />
      )}

      {focused && !modalOpen && !sealed && <CapsuleCard key={focused.id} capsule={focused} onClose={closeCard} />}

      {modalOpen && <SealModal nextNumber={nextNumber} initialTier={modalTier} onClose={closeModal} onSealed={handleSealed} />}

      {sealed && (
        <SealedShareCard
          capsule={sealed}
          onClose={closeSealed}
          onView={() => {
            setSealed(null)
            setFocusId(sealed.id)
          }}
        />
      )}

      {!focused && !welcomeOpen && !modalOpen && !sealed && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 z-10 text-center font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
          Drag to rotate · Pinch or scroll to zoom · Tap a capsule
        </p>
      )}
    </main>
  )
}
