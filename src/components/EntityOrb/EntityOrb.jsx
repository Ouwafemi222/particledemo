import { PerspectiveCamera } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function PointField({ count = 2600, color = '#a490ff' }) {
  const pointsRef = useRef(null)
  const { base, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const ph = new Float32Array(count)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1)
      const y = 1 - t * 2
      const rr = Math.sqrt(Math.max(0, 1 - y * y))
      const th = i * golden
      const j = 0.78 + Math.random() * 0.22
      pos[i * 3] = Math.cos(th) * rr * j
      pos[i * 3 + 1] = y * j
      pos[i * 3 + 2] = Math.sin(th) * rr * j
      ph[i] = Math.random() * Math.PI * 2
    }
    return { base: pos, phases: ph }
  }, [count])

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base), 3))
    return g
  }, [base])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const mesh = pointsRef.current
    if (!mesh) return
    mesh.rotation.y = t * 0.055
    mesh.rotation.x = Math.sin(t * 0.11) * 0.08

    const att = geometry.getAttribute('position')
    const dst = att.array
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const w = 0.014 * Math.sin(t * 0.85 + phases[i])
      dst[i3] = base[i3] * (1 + w)
      dst[i3 + 1] = base[i3 + 1] * (1 + w * 0.55)
      dst[i3 + 2] = base[i3 + 2] * (1 + w)
    }
    att.needsUpdate = true
  })

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color={color}
        size={0.019}
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

/**
 * Soft “entity” focal — point constellation that slowly breathes (original implementation).
 */
export function EntityOrb({
  color = '#b8a8ff',
  className = '',
  style,
}) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 3.15], fov: 42 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 2]}
        style={{ width: '100%', height: '100%', display: 'block' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 3.15]} />
        <PointField color={color} />
      </Canvas>
    </div>
  )
}
