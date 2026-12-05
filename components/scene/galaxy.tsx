'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  GALAXY_ARMS,
  GALAXY_RADIUS,
  GALAXY_SPIN,
  getArmHazeTexture,
  getFlareTexture,
  getGlowTexture,
  getNebulaTexture,
} from './textures'

function seededRandom(start: number) {
  let seed = start
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const CORE_WHITE = new THREE.Color('#fff6ea')
const LAVENDER = new THREE.Color('#c4b5fd')
const PURPLE = new THREE.Color('#a855f7')
const CYAN = new THREE.Color('#22d3ee')
const PINK = new THREE.Color('#f0abfc')

function buildArmStars(count: number, seed: number, spreadScale: number) {
  const rand = seededRandom(seed)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const r = Math.pow(rand(), 1.45) * GALAXY_RADIUS + 0.9
    const major = rand() < 0.82
    const branch = ((i % GALAXY_ARMS) / GALAXY_ARMS) * Math.PI * 2 + (major ? 0 : Math.PI / GALAXY_ARMS)
    const theta = branch + r * GALAXY_SPIN
    const spread = (0.3 + r * 0.11) * spreadScale * (major ? 1 : 1.8)
    const jitter = () => Math.pow(rand(), 2.6) * (rand() < 0.5 ? 1 : -1) * spread
    positions[i * 3] = Math.cos(theta) * r + jitter()
    positions[i * 3 + 1] = jitter() * 0.22
    positions[i * 3 + 2] = Math.sin(theta) * r + jitter()

    const t = r / GALAXY_RADIUS
    if (t < 0.12) color.copy(CORE_WHITE).lerp(LAVENDER, t / 0.12)
    else if (t < 0.4) color.copy(LAVENDER).lerp(PURPLE, (t - 0.12) / 0.28)
    else color.copy(PURPLE).lerp(CYAN, Math.min(1, (t - 0.4) / 0.4))
    const roll = rand()
    if (roll < 0.1) color.lerp(PINK, 0.7)
    else if (roll < 0.24) color.lerp(CYAN, 0.55)
    const brightness = (0.55 + rand() * 0.45) * (major ? 1 : 0.55)
    colors[i * 3] = color.r * brightness
    colors[i * 3 + 1] = color.g * brightness
    colors[i * 3 + 2] = color.b * brightness
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

function buildBulge(count: number) {
  const rand = seededRandom(97)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const r = Math.pow(rand(), 2.2) * 4.2 + 0.4
    const u = rand() * Math.PI * 2
    const v = Math.acos(2 * rand() - 1)
    positions[i * 3] = Math.sin(v) * Math.cos(u) * r
    positions[i * 3 + 1] = Math.cos(v) * r * 0.38
    positions[i * 3 + 2] = Math.sin(v) * Math.sin(u) * r
    color.copy(CORE_WHITE).lerp(LAVENDER, Math.min(1, r / 4.6))
    const b = 0.6 + rand() * 0.4
    colors[i * 3] = color.r * b
    colors[i * 3 + 1] = color.g * b
    colors[i * 3 + 2] = color.b * b
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

function GalaxyPoints({ geometry, size, opacity }: { geometry: THREE.BufferGeometry; size: number; opacity: number }) {
  const texture = getGlowTexture()
  return (
    <points geometry={geometry}>
      <pointsMaterial
        size={size}
        sizeAttenuation
        map={texture}
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function SpiralGalaxy() {
  const ref = useRef<THREE.Group>(null)
  const haze = getArmHazeTexture()
  const dust = useMemo(() => buildArmStars(52000, 3, 1), [])
  const knots = useMemo(() => buildArmStars(3200, 41, 0.55), [])
  const bulge = useMemo(() => buildBulge(9000), [])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012
  })

  const hazeSize = GALAXY_RADIUS * 2.3
  return (
    <group rotation={[0.08, 0, 0.04]}>
      <group ref={ref}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} renderOrder={-1}>
          <planeGeometry args={[hazeSize, hazeSize]} />
          <meshBasicMaterial
            map={haze}
            transparent
            opacity={0.95}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <GalaxyPoints geometry={dust} size={0.15} opacity={0.8} />
        <GalaxyPoints geometry={knots} size={0.5} opacity={0.9} />
        <GalaxyPoints geometry={bulge} size={0.28} opacity={0.55} />
      </group>
    </group>
  )
}

const NEBULA_COLORS = ['#7c3aed', '#9333ea', '#6d28d9', '#0e7490', '#0891b2', '#4c1d95', '#a21caf']

export function Nebula() {
  const ref = useRef<THREE.Group>(null)
  const texture = getNebulaTexture()

  const clouds = useMemo(() => {
    const rand = seededRandom(23)
    const near = Array.from({ length: 30 }, (_, i) => {
      const angle = rand() * Math.PI * 2
      const r = 8 + rand() * 24
      return {
        key: `n${i}`,
        position: [Math.cos(angle) * r, (rand() - 0.5) * 4, Math.sin(angle) * r] as [number, number, number],
        scale: 10 + rand() * 14,
        color: NEBULA_COLORS[i % NEBULA_COLORS.length],
        opacity: 0.07 + rand() * 0.1,
        rotation: rand() * Math.PI * 2,
      }
    })
    const far = Array.from({ length: 22 }, (_, i) => {
      const u = rand() * Math.PI * 2
      const v = (rand() - 0.5) * 1.1
      const r = 95 + rand() * 40
      return {
        key: `f${i}`,
        position: [Math.cos(u) * Math.cos(v) * r, Math.sin(v) * r, Math.sin(u) * Math.cos(v) * r] as [number, number, number],
        scale: 70 + rand() * 60,
        color: i % 3 === 0 ? '#0e7490' : i % 3 === 1 ? '#6d28d9' : '#4c1d95',
        opacity: 0.12 + rand() * 0.12,
        rotation: rand() * Math.PI * 2,
      }
    })
    return [...near, ...far]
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

export function StarGlints() {
  const texture = getFlareTexture()
  const glints = useMemo(() => {
    const rand = seededRandom(71)
    return Array.from({ length: 48 }, (_, i) => {
      const u = rand() * Math.PI * 2
      const v = (rand() - 0.5) * 1.4
      const r = 60 + rand() * 60
      return {
        key: i,
        position: [Math.cos(u) * Math.cos(v) * r, Math.sin(v) * r, Math.sin(u) * Math.cos(v) * r] as [number, number, number],
        scale: 1.6 + rand() * 3,
        color: rand() < 0.5 ? '#e0f2fe' : '#c4b5fd',
        phase: rand() * Math.PI * 2,
      }
    })
  }, [])
  const refs = useRef<(THREE.Sprite | null)[]>([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    glints.forEach((g, i) => {
      const s = refs.current[i]
      if (s) (s.material as THREE.SpriteMaterial).opacity = 0.55 + Math.sin(t * 1.3 + g.phase) * 0.35
    })
  })

  return (
    <group>
      {glints.map((g, i) => (
        <sprite
          key={g.key}
          ref={(el) => {
            refs.current[i] = el
          }}
          position={g.position}
          scale={[g.scale, g.scale, 1]}
        >
          <spriteMaterial map={texture} color={g.color} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  )
}

export function GenesisCore() {
  const core = useRef<THREE.Mesh>(null)
  const halo = useRef<THREE.Sprite>(null)
  const swirl = useRef<THREE.Group>(null)
  const glow = getGlowTexture()
  const haze = getArmHazeTexture()
  const coreColor = useMemo(() => new THREE.Color('#e6f4ff').multiplyScalar(5), [])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const pulse = 1 + Math.sin(t * 1.6) * 0.06
    core.current?.scale.setScalar(pulse)
    halo.current?.scale.setScalar(8 + Math.sin(t * 1.6) * 0.6)
    if (swirl.current) swirl.current.rotation.z += delta * 0.6
  })

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.45, 4]} />
        <meshBasicMaterial color={coreColor} toneMapped={false} />
      </mesh>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <group ref={swirl}>
          <mesh>
            <planeGeometry args={[4.2, 4.2]} />
            <meshBasicMaterial
              map={haze}
              color="#60a5fa"
              transparent
              opacity={0.9}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
      <sprite ref={halo} scale={8}>
        <spriteMaterial map={glow} color="#7c3aed" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={3.6}>
        <spriteMaterial map={glow} color="#3b82f6" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={1.8}>
        <spriteMaterial map={glow} color="#a5f3fc" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight color="#bfe9ff" intensity={40} distance={40} decay={1.6} />
    </group>
  )
}
