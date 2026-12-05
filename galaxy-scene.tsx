'use client'

import { Environment, Lightformer, OrbitControls, Stars } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { useCallback, useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { Capsule } from '@/lib/capsules'
import { CapsuleMesh } from './scene/capsule-mesh'
import { OrbitLabel, OrbitLabelTracker, OrbitalRings } from './scene/cosmos'
import { GenesisCore, Nebula, SpiralGalaxy, StarGlints } from './scene/galaxy'
import { LaunchSequence } from './scene/launch-sequence'
import { TargetLock } from './scene/target-lock'

type Registry = Map<number, THREE.Object3D>

const ORIGIN = new THREE.Vector3()
const FOCUS_DROP = 0.75
const RETURN_DISTANCE = 18

function CameraRig({ focusId, registry }: { focusId: number | null; registry: React.RefObject<Registry> }) {
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3 } | null
  const camera = useThree((s) => s.camera)
  const phase = useRef<'idle' | 'flying' | 'tracking' | 'returning'>('idle')
  const flyStarted = useRef(0)
  const temp = useRef({ pos: new THREE.Vector3(), dir: new THREE.Vector3(), desired: new THREE.Vector3(), move: new THREE.Vector3() })

  useEffect(() => {
    phase.current = focusId != null ? 'flying' : 'returning'
    flyStarted.current = performance.now()
  }, [focusId])

  useFrame((_, delta) => {
    if (!controls) return
    const target = controls.target
    const { pos, dir, desired, move } = temp.current
    const k = 1 - Math.exp(-delta * 3.2)

    if (focusId != null) {
      const obj = registry.current.get(focusId)
      if (!obj) return
      obj.getWorldPosition(pos)
      pos.y -= FOCUS_DROP

      if (phase.current === 'flying') {
        dir.copy(camera.position).sub(pos).normalize()
        desired.copy(pos).addScaledVector(dir, 5.2)
        desired.y = Math.max(desired.y, pos.y + 1.8)
        target.lerp(pos, k)
        camera.position.lerp(desired, k)
        const arrived = target.distanceTo(pos) < 0.04 && camera.position.distanceTo(desired) < 0.15
        if (arrived || performance.now() - flyStarted.current > 2600) phase.current = 'tracking'
      } else {
        move.copy(pos).sub(target)
        target.copy(pos)
        camera.position.add(move)
      }
    } else if (phase.current === 'returning') {
      target.lerp(ORIGIN, k)
      const distance = camera.position.length()
      if (distance < RETURN_DISTANCE) {
        camera.position.setLength(THREE.MathUtils.lerp(distance, RETURN_DISTANCE, k))
      }
      if (target.distanceTo(ORIGIN) < 0.02 && camera.position.length() > RETURN_DISTANCE - 0.2) phase.current = 'idle'
    }
  })

  return null
}

function SceneContents({
  capsules,
  focusId,
  newIds,
  onSelect,
  launching,
  onLaunchDone,
  labelRef,
}: Omit<GalaxySceneProps, 'nextNumber'> & { labelRef: React.RefObject<HTMLDivElement | null> }) {
  const registry = useRef<Registry>(new Map())
  const register = useCallback((id: number, obj: THREE.Object3D | null) => {
    if (obj) registry.current.set(id, obj)
    else registry.current.delete(id)
  }, [])
  const focusedTier = focusId != null ? capsules.find((c) => c.id === focusId)?.tier : undefined
  const getFocused = useCallback(() => (focusId != null ? registry.current.get(focusId) : undefined), [focusId])

  return (
    <>
      {focusedTier && <TargetLock key={focusId} getTarget={getFocused} tier={focusedTier} />}
      <color attach="background" args={['#03040b']} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[8, 10, 6]} intensity={1.2} color="#dbeafe" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#a5f3fc" position={[0, 5, -6]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#c4b5fd" position={[-6, 1, 3]} scale={[4, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="ring" intensity={4} color="#fde68a" position={[5, 2, 4]} scale={2} />
      </Environment>

      <Stars radius={140} depth={70} count={8000} factor={4.5} saturation={0.4} fade speed={1.2} />
      <StarGlints />
      <Nebula />
      <SpiralGalaxy />
      <GenesisCore />
      <OrbitalRings />
      <OrbitLabelTracker labelRef={labelRef} />

      {capsules.map((capsule) => (
        <CapsuleMesh
          key={capsule.id}
          capsule={capsule}
          isNew={newIds.has(capsule.id)}
          isFocused={capsule.id === focusId}
          onSelect={onSelect}
          register={register}
        />
      ))}

      {launching && <LaunchSequence key={launching.id} capsule={launching} onDone={onLaunchDone} />}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        rotateSpeed={0.55}
        zoomSpeed={0.8}
        minDistance={1.6}
        maxDistance={70}
        maxPolarAngle={Math.PI * 0.85}
      />
      <CameraRig focusId={focusId} registry={registry} />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.22} luminanceSmoothing={0.25} radius={0.75} />
        <Vignette darkness={0.65} offset={0.25} />
      </EffectComposer>
    </>
  )
}

export interface GalaxySceneProps {
  capsules: Capsule[]
  focusId: number | null
  newIds: Set<number>
  nextNumber: number
  onSelect: (id: number) => void
  launching: Capsule | null
  onLaunchDone: () => void
}

export default function GalaxyScene({ nextNumber, ...props }: GalaxySceneProps) {
  const labelRef = useRef<HTMLDivElement>(null)
  return (
    <div className="relative size-full overflow-hidden">
      <Canvas
        className="touch-none"
        dpr={[1, 1.75]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 11, 22], fov: 55, near: 0.05, far: 400 }}
      >
        <SceneContents {...props} labelRef={labelRef} />
      </Canvas>
      <OrbitLabel labelRef={labelRef} nextNumber={nextNumber} visible={props.focusId == null && !props.launching} />
    </div>
  )
}
