'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { capsuleOrbit, type Capsule } from '@/lib/capsules'
import { LAUNCH } from '@/lib/launch'
import { getAssets, HALF, RADIUS, VIP_SCALE } from './capsule-mesh'
import { getGlowTexture, getLockTexture, getScrollTexture } from './textures'

const ANCHOR_DISTANCE = 3
const OPEN_OFFSET = HALF * 1.5
const SHEET_W = HALF * 0.9
const SHEET_H = 0.34
const SHEET_X = RADIUS + 0.06
const SCROLL_Y = HALF * 0.5
const TUBE_RADIUS = RADIUS * 0.5
const CAPSULE_LENGTH = HALF * 2 + RADIUS * 2
const TRAIL = 26
const UP = new THREE.Vector3(0, 1, 0)
const ROLL_Z = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

export function LaunchSequence({ capsule, onDone }: { capsule: Capsule; onDone: () => void }) {
  const { geometry, material } = getAssets()
  const tier = capsule.tier
  const accent = tier === 'vip' ? '#ffc53d' : '#2ee6ff'
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null
  const orbit = useMemo(() => capsuleOrbit(capsule.id, tier), [capsule.id, tier])
  const glow = getGlowTexture()
  const lock = getLockTexture()
  const scrollTex = getScrollTexture(tier)
  const flashColor = useMemo(() => new THREE.Color(accent).multiplyScalar(6), [accent])

  const root = useRef<THREE.Group>(null)
  const glassHalf = useRef<THREE.Group>(null)
  const sheet = useRef<THREE.Mesh>(null)
  const tube = useRef<THREE.Mesh>(null)
  const seamFlash = useRef<THREE.Sprite>(null)
  const lockSprite = useRef<THREE.Sprite>(null)
  const ring = useRef<THREE.Mesh>(null)
  const flame = useRef<THREE.Group>(null)
  const shockwave = useRef<THREE.Mesh>(null)
  const trailRefs = useRef<(THREE.Sprite | null)[]>([])

  const state = useRef({
    started: -1,
    done: false,
    launchFrom: new THREE.Vector3(),
    launchScale: 1,
    trail: Array.from({ length: TRAIL }, () => new THREE.Vector3()),
    trailCount: 0,
    tmp: {
      forward: new THREE.Vector3(),
      target: new THREE.Vector3(),
      ctrl: new THREE.Vector3(),
      pos: new THREE.Vector3(),
      prev: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
    },
  })

  useEffect(() => {
    if (controls) controls.enabled = false
    return () => {
      if (controls) controls.enabled = true
    }
  }, [controls])

  const visibleScale = () => {
    const persp = camera as THREE.PerspectiveCamera
    const visH = 2 * ANCHOR_DISTANCE * Math.tan(THREE.MathUtils.degToRad(persp.fov / 2))
    const visW = visH * (size.width / size.height)
    return Math.min(visW * 0.5, visH * 0.42) / CAPSULE_LENGTH
  }

  const orbitTarget = (t: number, out: THREE.Vector3) => {
    const angle = orbit.angle + t * orbit.speed
    return out.set(
      Math.cos(angle) * orbit.radius,
      orbit.height + Math.sin(t * 0.7 + orbit.phase) * 0.08,
      Math.sin(angle) * orbit.radius,
    )
  }

  useFrame(({ clock }) => {
    const g = root.current
    if (!g) return
    const s = state.current
    const now = clock.elapsedTime
    if (s.started < 0) s.started = now
    const t = now - s.started
    const { forward, target, ctrl, pos, prev, dir, quat } = s.tmp

    if (t < LAUNCH.ignite) {
      camera.getWorldDirection(forward)
      g.position.copy(camera.position).addScaledVector(forward, ANCHOR_DISTANCE)
      g.quaternion.copy(camera.quaternion).multiply(ROLL_Z)
      const scale = visibleScale() * (0.6 + 0.4 * easeOut(span(t, 0, LAUNCH.appearEnd)))
      g.scale.setScalar(scale)
      s.launchFrom.copy(g.position)
      s.launchScale = scale
    } else {
      const f = span(t, LAUNCH.ignite, LAUNCH.arrive)
      const e = easeInOut(f)
      orbitTarget(now, target)
      ctrl.copy(s.launchFrom).lerp(target, 0.5)
      ctrl.y += 4
      prev.copy(g.position)
      const inv = 1 - e
      pos.copy(s.launchFrom).multiplyScalar(inv * inv).addScaledVector(ctrl, 2 * inv * e).addScaledVector(target, e * e)
      g.position.copy(pos)
      g.scale.setScalar(THREE.MathUtils.lerp(s.launchScale, tier === 'vip' ? VIP_SCALE : 1, easeOut(f)))
      dir.copy(pos).sub(prev)
      if (dir.lengthSq() > 1e-8) {
        quat.setFromUnitVectors(UP, dir.normalize())
        g.quaternion.slerp(quat, 0.18)
      }

      s.trail.unshift(s.trail.pop()!.copy(pos))
      s.trailCount = Math.min(TRAIL, s.trailCount + 1)
      trailRefs.current.forEach((sprite, i) => {
        if (!sprite) return
        const visible = i < s.trailCount
        sprite.visible = visible
        if (!visible) return
        sprite.position.copy(s.trail[i])
        const k = 1 - i / TRAIL
        const sc = g.scale.x * 0.55 * k * (1 - f * 0.4)
        sprite.scale.set(sc, sc, 1)
        ;(sprite.material as THREE.SpriteMaterial).opacity = 0.75 * k * (1 - f * 0.6)
      })

      if (f >= 1 && !s.done) {
        s.done = true
        onDone()
      }
    }

    if (glassHalf.current) {
      const close = easeInOut(span(t, LAUNCH.insertEnd, LAUNCH.closeEnd))
      glassHalf.current.position.y = OPEN_OFFSET * (1 - close)
    }

    const roll = easeInOut(span(t, LAUNCH.appearEnd, LAUNCH.rollEnd))
    if (sheet.current) {
      const h = SHEET_H * (1 - roll)
      sheet.current.visible = roll < 0.999
      sheet.current.scale.set(Math.max(h, 0.0001), SHEET_W, 1)
      sheet.current.position.set(SHEET_X + h / 2, SCROLL_Y, 0)
      ;(sheet.current.material as THREE.MeshBasicMaterial).opacity = easeOut(span(t, 0, LAUNCH.appearEnd))
    }
    if (tube.current) {
      const insert = easeInOut(span(t, LAUNCH.rollEnd, LAUNCH.insertEnd))
      const radius = THREE.MathUtils.lerp(0.012, TUBE_RADIUS, roll)
      tube.current.scale.set(radius / TUBE_RADIUS, 1, radius / TUBE_RADIUS)
      tube.current.position.set(THREE.MathUtils.lerp(SHEET_X + SHEET_H * (1 - roll), 0, insert), SCROLL_Y, 0)
    }

    const flash = span(t, LAUNCH.closeEnd, LAUNCH.closeEnd + 0.6)
    const flashOn = t >= LAUNCH.closeEnd && flash < 1
    if (seamFlash.current) {
      seamFlash.current.visible = flashOn
      const sc = 0.4 + easeOut(flash) * 1.6
      seamFlash.current.scale.set(sc, sc, 1)
      ;(seamFlash.current.material as THREE.SpriteMaterial).opacity = 1 - flash
    }
    if (ring.current) ring.current.scale.setScalar(flashOn ? 1 + Math.sin(flash * Math.PI) * 0.5 : 1)
    if (lockSprite.current) {
      const l = span(t, LAUNCH.closeEnd, LAUNCH.ignite + 0.2)
      lockSprite.current.visible = t >= LAUNCH.closeEnd && l < 1
      const sc = 0.16 + easeOut(Math.min(1, l * 3)) * 0.1
      lockSprite.current.scale.set(sc, sc, 1)
      ;(lockSprite.current.material as THREE.SpriteMaterial).opacity = l < 0.7 ? 1 : 1 - (l - 0.7) / 0.3
    }

    if (flame.current) {
      const ign = span(t, LAUNCH.ignite - 0.35, LAUNCH.ignite + 0.2)
      flame.current.visible = ign > 0
      const fade = 1 - span(t, LAUNCH.arrive - 0.5, LAUNCH.arrive)
      flame.current.scale.setScalar(ign * fade * (0.9 + Math.sin(now * 40) * 0.12))
    }

    if (shockwave.current) {
      const w = span(t, LAUNCH.ignite, LAUNCH.ignite + 1.3)
      shockwave.current.visible = tier === 'vip' && t >= LAUNCH.ignite && w < 1
      shockwave.current.position.copy(s.launchFrom)
      shockwave.current.quaternion.copy(camera.quaternion)
      shockwave.current.scale.setScalar(0.3 + easeOut(w) * 9)
      ;(shockwave.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - w)
    }
  })

  return (
    <>
      <group ref={root}>
        <mesh geometry={geometry.cylinder} material={material.metal[tier]} position={[0, -HALF / 2, 0]} />
        <mesh geometry={geometry.bottomCap} material={material.metal[tier]} position={[0, -HALF, 0]} />
        <mesh geometry={geometry.seal} material={material.seal[tier]} rotation={[Math.PI / 2, 0, 0]} />
        <group ref={glassHalf} position={[0, OPEN_OFFSET, 0]}>
          <mesh geometry={geometry.cylinder} material={material.glass[tier]} position={[0, HALF / 2, 0]} />
          <mesh geometry={geometry.topCap} material={material.glass[tier]} position={[0, HALF, 0]} />
        </group>
        <mesh ref={ring} geometry={geometry.ring} material={material.ring[tier]} rotation={[Math.PI / 2, 0, 0]} />

        <mesh ref={sheet} position={[SHEET_X + SHEET_H / 2, SCROLL_Y, 0]} rotation={[0, 0, 0]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={scrollTex} transparent side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <mesh ref={tube} position={[SHEET_X + SHEET_H, SCROLL_Y, 0]}>
          <cylinderGeometry args={[TUBE_RADIUS, TUBE_RADIUS, SHEET_W, 24]} />
          <meshBasicMaterial map={scrollTex} toneMapped={false} />
        </mesh>

        <sprite ref={seamFlash} visible={false}>
          <spriteMaterial map={glow} color={flashColor} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <sprite ref={lockSprite} visible={false} position={[0, 0, RADIUS * 1.6]} renderOrder={10}>
          <spriteMaterial map={lock} color={flashColor} transparent depthTest={false} depthWrite={false} toneMapped={false} />
        </sprite>

        <group ref={flame} position={[0, -HALF - RADIUS, 0]} visible={false}>
          <sprite position={[0, -0.05, 0]} scale={[0.22, 0.22, 1]}>
            <spriteMaterial map={glow} color="#ffffff" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <sprite position={[0, -0.16, 0]} scale={[0.34, 0.34, 1]}>
            <spriteMaterial map={glow} color={accent} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <sprite position={[0, -0.32, 0]} scale={[0.42, 0.42, 1]}>
            <spriteMaterial map={glow} color={tier === 'vip' ? '#ff8a1f' : '#3b82f6'} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      </group>

      {Array.from({ length: TRAIL }, (_, i) => (
        <sprite
          key={i}
          visible={false}
          ref={(el) => {
            trailRefs.current[i] = el
          }}
        >
          <spriteMaterial map={glow} color={accent} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}

      <mesh ref={shockwave} visible={false}>
        <ringGeometry args={[0.9, 1, 96]} />
        <meshBasicMaterial color={flashColor} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </>
  )
}
