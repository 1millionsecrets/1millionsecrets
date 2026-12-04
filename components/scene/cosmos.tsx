'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { formatCapsuleId } from '@/lib/capsules'
import { getGlowTexture, getNebulaTexture } from './textures'

export function SpiralGalaxy() {
  const ref = useRef<THREE.Points>(null)
  const texture = getGlowTexture()

  const geometry = useMemo(() => {
    const count = 26000
    const arms = 4
    const radius = 34
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const core = new THREE.Color('#ffe2b8')
    const mid = new THREE.Color('#a855f7')
    const outer = new THREE.Color('#22d3ee')
    const color = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.7) * radius + 1.2
      const branch = ((i % arms) / arms) * Math.PI * 2
      const spin = r * 0.26
      const spread = 0.35 + r * 0.1
      const jitter = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * spread
      positions[i * 3] = Math.cos(branch + spin) * r + jitter()
      positions[i * 3 + 1] = jitter() * 0.28
      positions[i * 3 + 2] = Math.sin(branch + spin) * r + jitter()

      const t = r / radius
      if (t < 0.35) color.copy(core).lerp(mid, t / 0.35)
      else color.copy(mid).lerp(outer, Math.min(1, (t - 0.35) / 0.5))
      const brightness = 0.45 + Math.random() * 0.55
      colors[i * 3] = color.r * brightness
      colors[i * 3 + 1] = color.g * brightness
      colors[i * 3 + 2] = color.b * brightness
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012
  })

  return (
    <points ref={ref} geometry={geometry} rotation={[0.08, 0, 0.04]}>
      <pointsMaterial
        size={0.17}
        sizeAttenuation
        map={texture}
        vertexColors
        transparent
        opacity={0.75}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

const NEBULA_COLORS = ['#7c3aed', '#a21caf', '#6d28d9', '#0e7490', '#0891b2', '#4c1d95']

export function Nebula() {
  const ref = useRef<THREE.Group>(null)
  const texture = getNebulaTexture()

  const clouds = useMemo(() => {
    return Array.from({ length: 46 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2
      const r = 5 + Math.random() * 26
      return {
        key: i,
        position: [Math.cos(angle) * r, (Math.random() - 0.5) * 5, Math.sin(angle) * r] as [number, number, number],
        scale: 9 + Math.random() * 16,
        color: NEBULA_COLORS[i % NEBULA_COLORS.length],
        opacity: 0.1 + Math.random() * 0.16,
        rotation: Math.random() * Math.PI * 2,
      }
    })
  }, [])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.006
  })

  return (
    <group ref={ref}>
      {clouds.map((c) => (
        <sprite key={c.key} position={c.position} scale={[c.scale, c.scale, 1]}>
          <spriteMaterial
            map={texture}
            color={c.color}
            transparent
            opacity={c.opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            rotation={c.rotation}
          />
        </sprite>
      ))}
    </group>
  )
}

export function GenesisCore() {
  const core = useRef<THREE.Mesh>(null)
  const halo = useRef<THREE.Sprite>(null)
  const glow = getGlowTexture()
  const coreColor = useMemo(() => new THREE.Color('#dff6ff').multiplyScalar(4), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const pulse = 1 + Math.sin(t * 1.6) * 0.06
    core.current?.scale.setScalar(pulse)
    halo.current?.scale.setScalar(7 + Math.sin(t * 1.6) * 0.5)
  })

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.5, 4]} />
        <meshBasicMaterial color={coreColor} toneMapped={false} />
      </mesh>
      <sprite ref={halo} scale={7}>
        <spriteMaterial map={glow} color="#8b5cf6" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={3}>
        <spriteMaterial map={glow} color="#67e8f9" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight color="#bfe9ff" intensity={40} distance={40} decay={1.6} />
    </group>
  )
}

function DottedRing({ radius, color, tilt, speed }: { radius: number; color: string; tilt: number; speed: number }) {
  const ref = useRef<THREE.Points>(null)
  const texture = getGlowTexture()
  const geometry = useMemo(() => {
    const count = Math.round(radius * 34)
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      positions[i * 3] = Math.cos(a) * radius
      positions[i * 3 + 2] = Math.sin(a) * radius
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [radius])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * speed
  })

  return (
    <points ref={ref} geometry={geometry} rotation={[tilt, 0, 0]}>
      <pointsMaterial
        size={0.07}
        map={texture}
        color={color}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function OrbitalRings() {
  return (
    <group>
      <DottedRing radius={3.4} color="#f5c451" tilt={0.05} speed={0.05} />
      <DottedRing radius={6.5} color="#67e8f9" tilt={-0.04} speed={-0.03} />
      <DottedRing radius={10.5} color="#67e8f9" tilt={0.03} speed={0.02} />
      <DottedRing radius={15} color="#a78bfa" tilt={-0.02} speed={-0.012} />
    </group>
  )
}

const LABEL_ANCHOR = new THREE.Vector3(0, 1.4, 0)

export function OrbitLabelTracker({ labelRef }: { labelRef: React.RefObject<HTMLDivElement | null> }) {
  const projected = useRef(new THREE.Vector3())
  useFrame(({ camera, size }) => {
    const el = labelRef.current
    if (!el) return
    const v = projected.current.copy(LABEL_ANCHOR).project(camera)
    const behind = v.z > 1
    const x = (v.x * 0.5 + 0.5) * size.width
    const y = (-v.y * 0.5 + 0.5) * size.height
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
    el.style.visibility = behind ? 'hidden' : 'visible'
  })
  return null
}

export function OrbitLabel({
  labelRef,
  nextNumber,
  visible,
}: {
  labelRef: React.RefObject<HTMLDivElement | null>
  nextNumber: number
  visible: boolean
}) {
  return (
    <div
      ref={labelRef}
      aria-hidden={!visible}
      className="pointer-events-none absolute top-0 left-0 z-[5] whitespace-nowrap rounded-full border border-primary/30 bg-background/40 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-primary uppercase backdrop-blur-sm transition-opacity duration-500 sm:text-xs"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {`Orbit open — Claim secret ${formatCapsuleId(nextNumber)}`}
    </div>
  )
}
