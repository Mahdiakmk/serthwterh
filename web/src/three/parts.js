import * as THREE from 'three'

// Materials are shared between every mesh in the assembly: fewer programs,
// consistent PBR response, and a single place to tune the "cold forge" look.
export const MATERIALS = {
  steel: { color: '#9aa4b1', metalness: 1, roughness: 0.3 },
  bright: { color: '#c7d0da', metalness: 1, roughness: 0.18 },
  dark: { color: '#33383f', metalness: 0.95, roughness: 0.42 },
  graphite: { color: '#1b1e23', metalness: 0.8, roughness: 0.55 },
  ion: { color: '#00f0ff', emissive: '#00f0ff', emissiveIntensity: 2.4, metalness: 0.3, roughness: 0.35 },
  ionSoft: {
    color: '#0b6d76',
    emissive: '#00f0ff',
    emissiveIntensity: 0.7,
    metalness: 0.6,
    roughness: 0.4,
    transparent: true,
    opacity: 0.6,
  },
}

export function createGearGeometry({
  teeth = 18,
  radius = 0.3,
  toothDepth = 0.055,
  thickness = 0.06,
  holeRadius = 0.085,
} = {}) {
  const shape = new THREE.Shape()
  const step = (Math.PI * 2) / teeth
  const outer = radius + toothDepth

  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step
    const points = [
      [radius, a0],
      [outer, a0 + step * 0.22],
      [outer, a0 + step * 0.42],
      [radius, a0 + step * 0.64],
    ]
    points.forEach(([r, angle], index) => {
      const x = Math.cos(angle) * r
      const y = Math.sin(angle) * r
      if (i === 0 && index === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })
  }
  shape.closePath()

  const hole = new THREE.Path()
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true)
  shape.holes.push(hole)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 1,
    curveSegments: 1,
    steps: 1,
  })
  geometry.center()
  geometry.computeVertexNormals()
  return geometry
}

export function createParticleField(count, spread) {
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * spread
    positions[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.6
    positions[i * 3 + 2] = (Math.random() - 0.5) * spread
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  return geometry
}
