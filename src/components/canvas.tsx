import { Canvas, useFrame } from '@react-three/fiber'
import {
  AccumulativeShadows,
  Center,
  Environment,
  RandomizedLight,
  useGLTF,
} from '@react-three/drei'
import { useRef } from 'react'
import { easing } from 'maath'
import { useSnapshot } from 'valtio'
import type * as THREE from 'three'
import type { GLTF } from 'three-stdlib'
import { state } from '@/store'

type GLTFResult = GLTF & {
  nodes: { T_Shirt_male: THREE.Mesh }
  materials: { lambert1: THREE.MeshStandardMaterial }
}

/* ---------- Scene ---------- */
export default function CanvasApp() {
  return (
    <div className="relative h-[100dvh] w-screen">
      {/* 3-D canvas */}
      <Canvas
        shadows
        eventPrefix="client"
        camera={{ position: [0, 0, 2.5], fov: 25 }}
        eventSource={document.getElementById('root') ?? undefined}
      >
        <ambientLight intensity={0.5} />
        <Environment files="/potsdamer_platz_1k.hdr" />

        <CameraRig>
          <Backdrop />
          <Center>
            <Shirt />
          </Center>
        </CameraRig>

        {/* <OrbitControls /> */}
      </Canvas>
      <ColorPickerOverlay />
    </div>
  )
}

/* ---------- Model ---------- */
function Shirt() {
  const snap = useSnapshot(state)
  const { nodes, materials } = useGLTF(
    '/shirt_baked_collapsed.glb',
  ) as unknown as GLTFResult

  useFrame((_, delta) =>
    easing.dampC(materials.lambert1.color, snap.selectedColor, 0.25, delta),
  )

  return (
    <mesh
      castShadow
      dispose={null}
      material-roughness={1}
      material={materials.lambert1}
      geometry={nodes.T_Shirt_male.geometry}
    />
  )
}

/* ---------- Overlay ---------- */
function ColorPickerOverlay() {
  const snap = useSnapshot(state)

  return (
    <div className="absolute bottom-6 right-6 rounded-2xl bg-white/20 p-4 shadow-xl backdrop-blur-md">
      <div className="flex space-x-4">
        {state.colors.map((color) => (
          <button
            key={color}
            onClick={() => (state.selectedColor = color)}
            className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
              snap.selectedColor === color
                ? 'border-gray-900 ring-2 ring-offset-1 ring-gray-900'
                : 'border-transparent'
            }`}
            style={{ backgroundColor: color }}
            aria-label={`pick ${color}`}
          />
        ))}
      </div>
    </div>
  )
}

/* ---------- helpers ---------- */
function Backdrop() {
  const shadows = useRef<any>(null)

  useFrame((_, delta) =>
    easing.dampC(
      shadows.current.getMesh().material.color,
      state.selectedColor,
      0.25,
      delta,
    ),
  )

  return (
    <AccumulativeShadows
      ref={shadows}
      temporal
      scale={6}
      frames={240}
      alphaTest={0.85}
      rotation={[Math.PI / 2, 0, 0]}
      position={[0, 0, -0.14]}
    >
      <RandomizedLight
        amount={4}
        radius={9}
        intensity={0.55}
        ambient={0.25}
        position={[5, 5, -10]}
      />
      <RandomizedLight
        amount={4}
        radius={5}
        intensity={0.25}
        ambient={0.55}
        position={[-5, 5, -9]}
      />
    </AccumulativeShadows>
  )
}

function CameraRig({ children }: { children: React.ReactNode }) {
  const group = useRef<any>(null)

  useFrame((states, delta) => {
    easing.damp3(states.camera.position, [0, 0, 2], 0.25, delta)
    easing.dampE(
      group.current.rotation,
      [states.pointer.y / 10, -states.pointer.x / 5, 0],
      0.25,
      delta,
    )
  })
  return <group ref={group}>{children}</group>
}

useGLTF.preload('/shirt_baked_collapsed.glb')
