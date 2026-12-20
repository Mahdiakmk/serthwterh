import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Engine from './Engine'
import { createParticleField } from './parts'
import { detectTier, hasWebGL } from './tier'
import { prefersReducedMotion, scrollState } from '../lib/scroll'

const CAMERA_PATH = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0.4, 6.6),
    new THREE.Vector3(2.1, 0.95, 5.4),
    new THREE.Vector3(-2.3, 0.55, 5.5),
    new THREE.Vector3(0, 2.7, 5.9),
    new THREE.Vector3(0.7, 0.15, 4.6),
    new THREE.Vector3(0, -0.5, 7.1),
  ],
  false,
  'catmullrom',
  0.4,
)

const TARGET_PATH = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(0, 0.15, 0),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.25, 0),
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(0, 0.7, 0),
  ],
  false,
  'catmullrom',
  0.4,
)

const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value))
  return x * x * (3 - 2 * x)
}

// Where the assembly sits on the explode/reassemble curve for a scroll position.
function explodeAt(progress) {
  if (progress < 0.14) return 0
  if (progress < 0.34) return smooth((progress - 0.14) / 0.2)
  if (progress < 0.62) return 1
  if (progress < 0.78) return 1 - smooth((progress - 0.62) / 0.16) * 0.92
  return 0.08
}

function ScrollDrive({ drive, reduced }) {
  const spin = useRef(0)

  useFrame((state, delta) => {
    const progress = scrollState.progress
    const clampedDelta = Math.min(0.05, delta)

    drive.current.progress = progress
    drive.current.velocity = scrollState.velocity
    drive.current.explode +=
      (explodeAt(progress) - drive.current.explode) * Math.min(1, clampedDelta * 2.6)

    if (!reduced) spin.current += clampedDelta * 0.075
    drive.current.spin = spin.current + progress * 2.2 + scrollState.orbit * 0.3
  })

  return null
}

const tempPosition = new THREE.Vector3()
const tempTarget = new THREE.Vector3()

function CameraRig({ drive, reduced }) {
  const { camera } = useThree()
  const currentPosition = useRef(new THREE.Vector3(0, 0.4, 6.6))
  const currentTarget = useRef(new THREE.Vector3(0, 0.1, 0))
  const orbit = useRef(0)

  useFrame((state, delta) => {
    const progress = drive.current.progress
    const clampedDelta = Math.min(0.05, delta)

    orbit.current += (scrollState.orbit - orbit.current) * Math.min(1, clampedDelta * 2.2)
    const angle = orbit.current

    CAMERA_PATH.getPoint(progress, tempPosition)
    TARGET_PATH.getPoint(progress, tempTarget)

    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const x = tempPosition.x * cos + tempPosition.z * sin
    const z = -tempPosition.x * sin + tempPosition.z * cos

    const parallaxX = reduced ? 0 : scrollState.pointerX * 0.42
    const parallaxY = reduced ? 0 : scrollState.pointerY * 0.22

    tempPosition.set(x + parallaxX, tempPosition.y - parallaxY, z)

    const ease = Math.min(1, clampedDelta * 3.4)
    currentPosition.current.lerp(tempPosition, ease)
    currentTarget.current.lerp(tempTarget, ease)

    camera.position.copy(currentPosition.current)
    camera.lookAt(currentTarget.current)
  })

  return null
}

function PointerLight({ tier, reduced }) {
  const light = useRef()
  useFrame((state, delta) => {
    if (!light.current) return
    const ease = Math.min(1, delta * 4)
    const targetX = reduced ? 0 : scrollState.pointerX * 3.2
    const targetY = reduced ? 1.6 : -scrollState.pointerY * 1.9 + 0.6
    light.current.position.x += (targetX - light.current.position.x) * ease
    light.current.position.y += (targetY - light.current.position.y) * ease
  })
  return (
    <pointLight
      ref={light}
      position={[0, 0.6, 2.6]}
      color="#00f0ff"
      intensity={tier === 'high' ? 16 : 9}
      distance={11}
      decay={2}
    />
  )
}

function Particles({ count, reduced }) {
  const ref = useRef()
  const geometry = useMemo(() => createParticleField(count, 26), [count])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    if (!ref.current || reduced) return
    ref.current.rotation.y += delta * 0.014
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.4
  })

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.028}
        color="#9fe9f4"
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function Architecture({ tier }) {
  const ref = useRef()

  const columns = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1
        return {
          position: [side * (3.6 + (i % 4) * 2.2), 1.2, -3.5 - Math.floor(i / 4) * 3.4],
          height: 6 + (i % 3),
        }
      }),
    [],
  )

  useFrame(() => {
    if (!ref.current) return
    ref.current.position.z = scrollState.progress * 3.4
    ref.current.rotation.y = scrollState.progress * 0.08
  })

  return (
    <group ref={ref}>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.35, 0]} receiveShadow={tier === 'high'}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#0c0d10" metalness={0.75} roughness={0.62} />
      </mesh>
      <gridHelper args={[60, 60, '#1d2127', '#101216']} position={[0, -2.34, 0]} />

      {/* structural columns */}
      {columns.map((column, index) => (
        <mesh key={index} position={column.position} castShadow={tier === 'high'}>
          <boxGeometry args={[0.42, column.height, 0.42]} />
          <meshStandardMaterial color="#24282e" metalness={0.9} roughness={0.48} />
        </mesh>
      ))}

      {/* overhead rails */}
      {[-6.5, -10.5].map((z, index) => (
        <mesh key={z} position={[0, 3.6 + index * 0.3, z]} castShadow={false}>
          <boxGeometry args={[24, 0.14, 0.14]} />
          <meshStandardMaterial color="#2c3138" metalness={0.95} roughness={0.4} />
        </mesh>
      ))}

      {/* far ring structure */}
      <mesh position={[0, 0.4, -11]}>
        <torusGeometry args={[5.4, 0.03, 6, 72]} />
        <meshStandardMaterial color="#0b6d76" emissive="#00f0ff" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, 0.4, -13.5]}>
        <torusGeometry args={[7.4, 0.02, 6, 72]} />
        <meshStandardMaterial color="#123a44" emissive="#00f0ff" emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}

function Scene({ tier, reduced, drive }) {
  const shadow = tier === 'high'

  return (
    <>
      <color attach="background" args={['#080809']} />
      <fog attach="fog" args={['#080809', 10, 30]} />

      <ambientLight intensity={0.42} color="#2a3340" />
      <directionalLight
        position={[4.5, 6.5, 4]}
        intensity={2.4}
        color="#e6efff"
        castShadow={shadow}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
      <directionalLight position={[-5.5, 1.4, -4]} intensity={2.1} color="#2a63b8" />
      <spotLight
        position={[0, 6, 1.5]}
        angle={0.65}
        penumbra={1}
        intensity={shadow ? 22 : 12}
        color="#ffffff"
        distance={18}
        decay={2}
      />
      <PointerLight tier={tier} reduced={reduced} />

      <Environment resolution={tier === 'high' ? 256 : 64} frames={1}>
        <Lightformer
          intensity={4}
          position={[0, 5, -9]}
          scale={[12, 6, 1]}
          color="#7fb6ff"
        />
        <Lightformer intensity={2.4} position={[-6, 1, 2]} scale={[6, 8, 1]} color="#ffffff" />
        <Lightformer intensity={1.6} position={[6, -1, 1]} scale={[6, 6, 1]} color="#00f0ff" />
        <Lightformer intensity={1.2} position={[0, -4, 0]} scale={[10, 10, 1]} color="#1a2230" />
      </Environment>

      <ScrollDrive drive={drive} reduced={reduced} />
      <CameraRig drive={drive} reduced={reduced} />
      <Architecture tier={tier} />
      <Engine drive={drive} tier={tier} />
      <Particles count={tier === 'high' ? 520 : 140} reduced={reduced} />
    </>
  )
}

export default function EngineScene() {
  const [tier, setTier] = useState(() => detectTier())
  const [supported, setSupported] = useState(() => hasWebGL())
  const reduced = useMemo(() => prefersReducedMotion(), [])
  const drive = useRef({ progress: 0, explode: 0, spin: 0, velocity: 0 })

  useEffect(() => {
    const onResize = () => setTier(detectTier())
    window.addEventListener('resize', onResize)
    setSupported(hasWebGL())
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      {supported ? (
        <Canvas
          dpr={[1, tier === 'high' ? 1.75 : 1.15]}
          camera={{ fov: 42, near: 0.1, far: 60, position: [0, 0.4, 6.6] }}
          gl={{
            antialias: tier === 'high',
            powerPreference: 'high-performance',
            alpha: false,
          }}
          performance={{ min: 0.6 }}
        >
          <Suspense fallback={null}>
            <Scene tier={tier} reduced={reduced} drive={drive} />
          </Suspense>
        </Canvas>
      ) : (
        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[46vh] w-[46vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="absolute left-1/2 top-1/2 h-[62vh] w-[62vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ion/20" />
          <div className="absolute left-1/2 top-1/2 h-[30vh] w-[30vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.18),transparent_70%)]" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_85%_at_50%_35%,transparent_35%,rgba(8,8,9,0.55)_78%,#080809_100%)]" />
    </div>
  )
}
