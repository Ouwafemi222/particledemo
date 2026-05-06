import { PerspectiveCamera } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

import particleFrag from './shaders/particle.frag.glsl?raw'
import particleVert from './shaders/particle.vert.glsl?raw'

const CLOUD_COUNT = 10500
const STAR_COUNT = 3800

function smootherRamp(x, edge0, edge1) {
  return THREE.MathUtils.smootherstep(x, edge0, edge1)
}

function buildFibonacciSphere(count, radius) {
  const positions = new Float32Array(count * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1)
    const y = 1 - t * 2
    const rr = Math.sqrt(Math.max(0, 1 - y * y))
    const th = i * golden
    const j = 0.72 + Math.random() * 0.28
    const r = radius * j
    positions[i * 3] = Math.cos(th) * rr * r
    positions[i * 3 + 1] = y * r
    positions[i * 3 + 2] = Math.sin(th) * rr * r
  }
  return positions
}

function randomIn(min, max) {
  return min + Math.random() * (max - min)
}

function buildFaceTargetPoints(count) {
  const out = new Float32Array(count * 3)
  const feature = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1)
    const y0 = 1 - t * 2
    const r = Math.sqrt(Math.max(0, 1 - y0 * y0))
    const th = i * 2.3999632297

    // Start from quasi-regular sphere distribution, then deform into face.
    let x = Math.cos(th) * r
    let y = y0
    let z = Math.sin(th) * r

    x *= 0.78
    y *= 1.05
    z *= 0.72
    const front = THREE.MathUtils.smoothstep(z, -0.18, 0.9)

    const nose = Math.exp(-((x / 0.13) ** 2 + ((y - 0.02) / 0.22) ** 2)) * 0.3
    const noseBridge = Math.exp(-((x / 0.08) ** 2 + ((y - 0.22) / 0.26) ** 2)) * 0.14
    const eyeL = Math.exp(-(((x + 0.2) / 0.11) ** 2 + ((y - 0.18) / 0.09) ** 2))
    const eyeR = Math.exp(-(((x - 0.2) / 0.11) ** 2 + ((y - 0.18) / 0.09) ** 2))
    const cheekL = Math.exp(-(((x + 0.34) / 0.18) ** 2 + ((y + 0.02) / 0.24) ** 2))
    const cheekR = Math.exp(-(((x - 0.34) / 0.18) ** 2 + ((y + 0.02) / 0.24) ** 2))
    const mouth = Math.exp(-((x / 0.31) ** 2 + ((y + 0.34) / 0.08) ** 2))
    const chin = Math.exp(-((x / 0.22) ** 2 + ((y + 0.62) / 0.15) ** 2))

    z += front * (nose + noseBridge + (cheekL + cheekR) * 0.06)
    z -= front * ((eyeL + eyeR) * 0.13 + mouth * 0.08)
    y -= chin * 0.03

    const jawNarrow = THREE.MathUtils.smoothstep(-0.2, -0.92, y)
    x *= 1.0 - jawNarrow * 0.26

    const shell = randomIn(0.985, 1.02)
    const jitter = 0.015 + (1 - front) * 0.02

    const i3 = i * 3
    out[i3] = x * 1.18 * shell + randomIn(-jitter, jitter)
    out[i3 + 1] = y * 1.09 + 0.03 + randomIn(-jitter, jitter)
    out[i3 + 2] = z * 1.05 + randomIn(-jitter, jitter)
    feature[i] = THREE.MathUtils.clamp(front * (nose * 1.5 + (eyeL + eyeR) * 1.4 + noseBridge), 0, 1)
  }
  return { points: out, feature }
}


function Cloud({ onFormationProgress }) {
  const groupRef = useRef(null)
  const materialRef = useRef(null)
  const hitSurfaceRef = useRef(null)
  const mouseTarget = useRef(new THREE.Vector3(0, 0, 1.6))
  const mouseCurrent = useRef(new THREE.Vector3(0, 0, 1.6))
  const mouseForce = useRef(0)
  const lastProgress = useRef(-1)
  const { raycaster, mouse } = useThree()

  const { geometry } = useMemo(() => {
    const positions = buildFibonacciSphere(CLOUD_COUNT, 2.2)
    const targetData = buildFaceTargetPoints(CLOUD_COUNT)
    const target = targetData.points
    const aSize = new Float32Array(CLOUD_COUNT)
    const aJit = new Float32Array(CLOUD_COUNT)
    const aPhase = new Float32Array(CLOUD_COUNT)
    for (let i = 0; i < CLOUD_COUNT; i++) {
      aSize[i] = Math.random()
      aJit[i] = Math.random()
      aPhase[i] = Math.random()
    }
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aTarget', new THREE.BufferAttribute(target, 3))
    geom.setAttribute('aFeature', new THREE.BufferAttribute(targetData.feature, 1))
    geom.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1))
    geom.setAttribute('aJitter', new THREE.BufferAttribute(aJit, 1))
    geom.setAttribute('aPhase', new THREE.BufferAttribute(aPhase, 1))
    return { geometry: geom }
  }, [])

  useFrame((state) => {
    const { camera, clock } = state
    const t = clock.elapsedTime
    const morph = smootherRamp(Math.min(t, 3.0), 0.0, 3.0)
    const dissolve = 0.0
    const formed = morph

    if (groupRef.current) {
      const drift = 0.01 + formed * 0.005
      groupRef.current.rotation.y = t * drift
      groupRef.current.rotation.x = Math.sin(t * 0.05) * 0.018 * (1 - formed * 0.3)
      groupRef.current.rotation.z = Math.sin(t * 0.04) * 0.008
    }

    camera.position.x = Math.sin(t * 0.06) * 0.028
    camera.position.y = 0.04 + Math.sin(t * 0.045) * 0.018
    camera.position.z = 4.92
    camera.lookAt(0, -0.015 - formed * 0.02, 0)

    if (hitSurfaceRef.current) {
      raycaster.setFromCamera(mouse, camera)
      const hits = raycaster.intersectObject(hitSurfaceRef.current, false)
      if (hits.length > 0) {
        mouseTarget.current.copy(hits[0].point)
        if (groupRef.current) groupRef.current.worldToLocal(mouseTarget.current)
        mouseForce.current = THREE.MathUtils.lerp(mouseForce.current, 1, 0.1)
      } else {
        mouseTarget.current.set(0, 0, 1.6)
        mouseForce.current = THREE.MathUtils.lerp(mouseForce.current, 0, 0.08)
      }
      mouseCurrent.current.lerp(mouseTarget.current, 0.12)
    }

    if (materialRef.current?.uniforms) {
      const u = materialRef.current.uniforms
      u.uTime.value = t
      u.uMorph.value = morph
      u.uDissolve.value = dissolve
      u.uFormed.value = formed
      u.uMouse.value.copy(mouseCurrent.current)
      u.uMouseForce.value = mouseForce.current
    }

    if (onFormationProgress && Math.abs(formed - lastProgress.current) > 0.01) {
      lastProgress.current = formed
      onFormationProgress(formed)
    }
  })

  return (
    <group ref={groupRef}>
      <mesh ref={hitSurfaceRef} visible={false}>
        <sphereGeometry args={[1.4, 24, 24]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          uniforms={{
            uTime: { value: 0 },
            uMorph: { value: 0 },
            uDissolve: { value: 0 },
            uFormed: { value: 0 },
            uMouse: { value: new THREE.Vector3(0, 0, 1.6) },
            uMouseForce: { value: 0 },
          }}
          vertexShader={particleVert}
          fragmentShader={particleFrag}
          transparent
          depthWrite={false}
          depthTest
          lights={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

function Starfield() {
  const ref = useRef(null)
  const geometry = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 12 + Math.random() * 28
      const u = Math.random() * 2 - 1
      const a = Math.random() * Math.PI * 2
      const s = Math.sqrt(1 - u * u) * r
      positions[i * 3] = Math.cos(a) * s
      positions[i * 3 + 1] = u * r
      positions[i * 3 + 2] = Math.sin(a) * s
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [])

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.0035
  })

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#b8cfff"
        size={0.022}
        transparent
        opacity={0.28}
        depthWrite={false}
        fog={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

function Scene({ onFormationProgress }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.05, 4.52]} fov={46} near={0.1} far={80} />
      <Starfield />
      <Cloud onFormationProgress={onFormationProgress} />
    </>
  )
}

/**
 * Layered particle hero: stars → blue wave ribbon → morphing magenta/violet cloud (additive on CSS gradient).
 */
export function ImmersiveParticleField({ className, style, dpr = [1, 2], onFormationProgress }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Canvas
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        dpr={dpr}
        style={{ width: '100%', height: '100%', display: 'block' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
      >
        <Scene onFormationProgress={onFormationProgress} />
      </Canvas>
    </div>
  )
}
