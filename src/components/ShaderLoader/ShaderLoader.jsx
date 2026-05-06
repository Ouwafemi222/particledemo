import { OrthographicCamera } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import fragmentShader from './shaders/background.frag.glsl?raw'
import vertexShader from './shaders/background.vert.glsl?raw'

function resolvePalette(accentInput) {
  const accent = new THREE.Color(
    typeof accentInput === 'string' ? accentInput : `#${accentInput}`,
  )
  const base = new THREE.Color('#030306')
  base.lerp(accent, 0.06)
  return { accent, base }
}

function ShaderPlane({
  color,
  transparentBackground,
  intensity,
}) {
  const meshRef = useRef(null)
  const materialRef = useRef(null)
  const { viewport, gl } = useThree()

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uAccent: { value: new THREE.Color('#7dd3fc') },
      uBase: { value: new THREE.Color('#030306') },
      uTransparent: { value: 0 },
      uIntensity: { value: 1 },
    }),
    [],
  )

  useEffect(() => {
    const { accent, base } = resolvePalette(color)
    uniforms.uAccent.value.copy(accent)
    uniforms.uBase.value.copy(base)
  }, [color, uniforms])

  useEffect(() => {
    uniforms.uTransparent.value = transparentBackground ? 1 : 0
  }, [transparentBackground, uniforms])

  useEffect(() => {
    uniforms.uIntensity.value = intensity
  }, [intensity, uniforms])

  useFrame((state) => {
    const mat = materialRef.current
    const mesh = meshRef.current
    if (!mat || !mesh) return

    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uResolution.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight)

    mesh.scale.set(viewport.width, viewport.height, 1)
  })

  return (
    <mesh ref={meshRef} frustumCulled={false}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  )
}

function Scene(props) {
  return (
    <Suspense fallback={null}>
      <OrthographicCamera makeDefault position={[0, 0, 1]} zoom={1} near={0.1} far={10} />
      <ShaderPlane {...props} />
    </Suspense>
  )
}

/**
 * Fullscreen orthographic WebGL backdrop with layered FBM + cinematic motion.
 * Suitable as a hero or modal overlay; set transparentBackground for glass overlays.
 */
export function ShaderLoader({
  color = '#7dd3fc',
  transparentBackground = false,
  intensity = 1,
  className,
  style,
  children,
  pointerEvents = 'none',
  dpr = [1, 2],
}) {
  const wrapperStyle = {
    position: 'absolute',
    inset: 0,
    pointerEvents,
    ...style,
  }

  return (
    <div className={className} style={wrapperStyle}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <Canvas
          key={transparentBackground ? 'alpha' : 'opaque'}
          gl={{
            alpha: true,
            antialias: false,
            stencil: false,
            depth: false,
            powerPreference: 'high-performance',
          }}
          dpr={dpr}
          style={{ width: '100%', height: '100%', display: 'block' }}
          onCreated={({ gl }) => {
            gl.setClearColor(
              0x050508,
              transparentBackground ? 0 : 1,
            )
          }}
        >
          <Scene
            color={color}
            transparentBackground={transparentBackground}
            intensity={intensity}
          />
        </Canvas>
      </div>
      {children ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'auto',
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}
