'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Tier } from '@/lib/capsules'

const COLORS: Record<Tier, string> = { standard: '#2ee6ff', vip: '#ffc53d' }

function bracketGeometry() {
  const geometries: THREE.BufferGeometry[] = []
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.RingGeometry(1.32, 1.4, 24, 1, i * (Math.PI / 2) + 0.18, Math.PI / 2 - 0.36)
    geometries.push(arc)
  }
  return geometries
}

export function TargetLock({ getTarget, tier }: { getTarget: () => THREE.Object3D | undefined; tier: Tier }) {
  const group = useRef<THREE.Group>(null)
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Mesh>(null)
  const ticks = useRef<THREE.Group>(null)
  const lock = useRef(0)
  const temp = useMemo(() => new THREE.Vector3(), [])
  const brackets = useMemo(bracketGeometry, [])
  const dashed = useMemo(() => new THREE.RingGeometry(0.98, 1.02, 64, 1), [])
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(COLORS[tier]).multiplyScalar(1.3),
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
      }),
    [tier],
  )

  useEffect(
    () => () => {
      material.dispose()
      dashed.dispose()
      brackets.forEach((g) => g.dispose())
    },
    [material, dashed, brackets],
  )

  useFrame(({ camera, clock }, delta) => {
    const obj = getTarget()
    if (!group.current) return
    group.current.visible = !!obj
    if (!obj) return
    obj.getWorldPosition(temp)
    group.current.position.copy(temp)
    group.current.quaternion.copy(camera.quaternion)

    lock.current = Math.min(1, lock.current + delta / 0.9)
    const p = 1 - Math.pow(1 - lock.current, 3)
    const scale = (tier === 'vip' ? 1.35 : 1) * THREE.MathUtils.lerp(2.6, 1, p)
    group.current.scale.setScalar(scale)

    const t = clock.elapsedTime
    material.opacity = p * (0.75 + Math.sin(t * 6) * 0.15)
    if (outer.current) outer.current.rotation.z = t * 0.9 + (1 - p) * 2
    if (inner.current) inner.current.rotation.z = -t * 1.6
    if (ticks.current) ticks.current.rotation.z = -t * 0.4
  })

  return (
    <group ref={group} renderOrder={10}>
      <group ref={outer}>
        {brackets.map((g, i) => (
          <mesh key={i} geometry={g} material={material} />
        ))}
      </group>
      <mesh ref={inner} geometry={dashed} material={material} scale={0.72} />
      <group ref={ticks}>
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            material={material}
            rotation={[0, 0, (i * Math.PI) / 2]}
            position={[Math.cos((i * Math.PI) / 2) * 1.6, Math.sin((i * Math.PI) / 2) * 1.6, 0]}
          >
            <planeGeometry args={[0.32, 0.05]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
