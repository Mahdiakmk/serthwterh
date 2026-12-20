import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { MATERIALS, createGearGeometry } from './parts'

function Exploded({ base = [0, 0, 0], dir = [0, 0, 0], drive, children, ...rest }) {
  const ref = useRef()
  useFrame(() => {
    const amount = drive.current.explode
    ref.current.position.set(
      base[0] + dir[0] * amount,
      base[1] + dir[1] * amount,
      base[2] + dir[2] * amount,
    )
  })
  return (
    <group ref={ref} position={base} {...rest}>
      {children}
    </group>
  )
}

export default function Engine({ drive, tier }) {
  const root = useRef()
  const gearA = useRef()
  const gearB = useRef()
  const gearC = useRef()
  const turboFan = useRef()
  const pistonRefs = useRef([])

  const segments = tier === 'high' ? 28 : 14
  const gearGeometry = useMemo(
    () => createGearGeometry({ teeth: 20, radius: 0.3, toothDepth: 0.06 }),
    [],
  )
  const smallGearGeometry = useMemo(
    () => createGearGeometry({ teeth: 12, radius: 0.17, toothDepth: 0.05, holeRadius: 0.05 }),
    [],
  )

  const cylinders = useMemo(() => Array.from({ length: 6 }, (_, i) => -0.8 + i * 0.32), [])
  const bolts = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        x: -0.9 + (i % 4) * 0.6,
        z: i < 4 ? -0.62 : 0.62,
      })),
    [],
  )

  useFrame((state, delta) => {
    const data = drive.current
    const t = state.clock.elapsedTime
    const speed = 0.7 + Math.min(1.6, Math.abs(data.velocity) * 1.2)

    root.current.rotation.y = data.spin
    root.current.rotation.x = Math.sin(data.spin * 0.7) * 0.05
    root.current.rotation.z = Math.sin(data.spin * 0.35) * 0.02

    if (gearA.current) gearA.current.rotation.z -= delta * speed * 1.15
    if (gearB.current) gearB.current.rotation.z += delta * speed * 1.9
    if (gearC.current) gearC.current.rotation.z -= delta * speed * 2.6
    if (turboFan.current) turboFan.current.rotation.z -= delta * speed * 5.5

    const stroke = Math.sin(t * 2.2) * 0.035 * (1 + Math.min(2, Math.abs(data.velocity) * 2))
    pistonRefs.current.forEach((piston, index) => {
      if (!piston) return
      piston.position.y = 0.22 + Math.sin(t * 2.2 + index * 1.05) * 0.05 + stroke
    })
  })

  return (
    <group ref={root}>
      {/* Core block + bearing caps */}
      <Exploded drive={drive} base={[0, 0, 0]} dir={[0, 0, 0]}>
        <RoundedBox args={[2.05, 0.86, 1.12]} radius={0.05} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial {...MATERIALS.steel} />
        </RoundedBox>
        <RoundedBox args={[2.16, 0.12, 1.2]} radius={0.03} smoothness={2} position={[0, -0.48, 0]}>
          <meshStandardMaterial {...MATERIALS.graphite} />
        </RoundedBox>
        {/* seam lines */}
        <mesh position={[0, 0.02, 0.57]}>
          <boxGeometry args={[1.9, 0.012, 0.012]} />
          <meshStandardMaterial {...MATERIALS.ion} />
        </mesh>
        <mesh position={[0, 0.02, -0.57]}>
          <boxGeometry args={[1.9, 0.012, 0.012]} />
          <meshStandardMaterial {...MATERIALS.ionSoft} />
        </mesh>
        {bolts.map((bolt, index) => (
          <mesh key={index} position={[bolt.x, 0.36, bolt.z]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.1, 8]} />
            <meshStandardMaterial {...MATERIALS.bright} />
          </mesh>
        ))}
      </Exploded>

      {/* Left bank: six cylinders + pistons */}
      <Exploded
        drive={drive}
        base={[0, 0.5, -0.34]}
        dir={[-0.1, 0.9, -1.05]}
        rotation={[0.24, 0, 0]}
      >
        {cylinders.map((x, index) => (
          <group key={index} position={[x, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.145, 0.145, 0.62, segments]} />
              <meshStandardMaterial {...MATERIALS.dark} />
            </mesh>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.115, 0.115, 0.12, segments]} />
              <meshStandardMaterial {...MATERIALS.bright} />
            </mesh>
            <mesh
              ref={(node) => {
                pistonRefs.current[index] = node
              }}
              position={[0, 0.22, 0]}
            >
              <cylinderGeometry args={[0.1, 0.1, 0.09, segments]} />
              <meshStandardMaterial {...MATERIALS.steel} />
            </mesh>
          </group>
        ))}
      </Exploded>

      {/* Right bank */}
      <Exploded
        drive={drive}
        base={[0, 0.5, 0.34]}
        dir={[0.1, 0.9, 1.05]}
        rotation={[-0.24, 0, 0]}
      >
        {cylinders.map((x, index) => (
          <group key={index} position={[x, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.145, 0.145, 0.62, segments]} />
              <meshStandardMaterial {...MATERIALS.dark} />
            </mesh>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.115, 0.115, 0.12, segments]} />
              <meshStandardMaterial {...MATERIALS.bright} />
            </mesh>
          </group>
        ))}
      </Exploded>

      {/* Cam covers */}
      <Exploded drive={drive} base={[0, 0.96, -0.52]} dir={[0, 1.35, -0.95]} rotation={[0.24, 0, 0]}>
        <RoundedBox args={[1.95, 0.1, 0.36]} radius={0.02} smoothness={2} castShadow>
          <meshStandardMaterial {...MATERIALS.bright} />
        </RoundedBox>
      </Exploded>
      <Exploded drive={drive} base={[0, 0.96, 0.52]} dir={[0, 1.35, 0.95]} rotation={[-0.24, 0, 0]}>
        <RoundedBox args={[1.95, 0.1, 0.36]} radius={0.02} smoothness={2} castShadow>
          <meshStandardMaterial {...MATERIALS.bright} />
        </RoundedBox>
      </Exploded>

      {/* Crankshaft */}
      <Exploded drive={drive} base={[0, -0.34, 0]} dir={[0, -1.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.085, 0.085, 2.25, segments]} />
          <meshStandardMaterial {...MATERIALS.bright} />
        </mesh>
        {[-0.6, 0, 0.6].map((offset) => (
          <mesh key={offset} position={[offset, 0, 0]} castShadow>
            <boxGeometry args={[0.16, 0.36, 0.12]} />
            <meshStandardMaterial {...MATERIALS.dark} />
          </mesh>
        ))}
      </Exploded>

      {/* Gear train */}
      <Exploded drive={drive} base={[-1.32, 0.12, 0.44]} dir={[-1.55, 0.35, 1.05]}>
        <mesh ref={gearA} geometry={gearGeometry} castShadow>
          <meshStandardMaterial {...MATERIALS.steel} />
        </mesh>
        <mesh
          ref={gearB}
          geometry={smallGearGeometry}
          position={[0.42, -0.28, 0.02]}
          castShadow
        >
          <meshStandardMaterial {...MATERIALS.bright} />
        </mesh>
        <mesh ref={gearC} geometry={smallGearGeometry} position={[-0.1, 0.46, 0.03]}>
          <meshStandardMaterial {...MATERIALS.ionSoft} />
        </mesh>
      </Exploded>

      {/* Turbo unit */}
      <Exploded drive={drive} base={[1.24, 0.16, -0.1]} dir={[1.45, 0.55, -0.9]} rotation={[0, 0, 0.2]}>
        <mesh castShadow>
          <torusGeometry args={[0.24, 0.1, 12, segments]} />
          <meshStandardMaterial {...MATERIALS.dark} />
        </mesh>
        <mesh ref={turboFan} position={[0, 0, 0.02]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, segments]} />
          <meshStandardMaterial {...MATERIALS.bright} />
        </mesh>
        <mesh position={[0.26, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.36, 12]} />
          <meshStandardMaterial {...MATERIALS.steel} />
        </mesh>
      </Exploded>

      {/* Orbital rings: industrial architecture around the block */}
      <group rotation={[Math.PI / 2.1, 0, 0]}>
        <mesh>
          <torusGeometry args={[1.55, 0.006, 6, 96]} />
          <meshStandardMaterial {...MATERIALS.ionSoft} />
        </mesh>
      </group>
      <group rotation={[Math.PI / 1.85, 0.4, 0.2]}>
        <mesh>
          <torusGeometry args={[1.95, 0.005, 6, 96]} />
          <meshStandardMaterial {...MATERIALS.ionSoft} />
        </mesh>
      </group>
    </group>
  )
}
