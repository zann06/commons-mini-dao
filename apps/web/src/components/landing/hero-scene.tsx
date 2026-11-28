"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Graphite wireframe orb.
 *
 * The scene is lit like a pencil technical drawing rather than a glowing object:
 * ink-coloured geometry on a transparent canvas, with the bottle-green accent
 * reserved for the orbit nodes that mark the governance lifecycle. Additive
 * blending and glow are gone — on paper, "bright" reads as "wrong".
 */
const INK = "#262622";
const ACCENT = "#185C3D";

/**
 * A Fibonacci-distributed particle shell. Deterministic, so the orb looks identical on
 * every load and does not flicker between renders.
 */
function ParticleShell({ count = 1800, radius = 1.55 }: { count?: number; radius?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let index = 0; index < count; index += 1) {
      const y = 1 - (index / Math.max(1, count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * index;
      // Deterministic pseudo-jitter keeps the shell from looking like a perfect sphere.
      const jitter = 1 + (((Math.sin(index * 12.9898) * 43758.5453) % 1) + 1) * 0.02;
      const r = radius * jitter;

      array[index * 3] = Math.cos(theta) * radiusAtY * r;
      array[index * 3 + 1] = y * r;
      array[index * 3 + 2] = Math.sin(theta) * radiusAtY * r;
    }

    return array;
  }, [count, radius]);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    if (!points) return;
    points.rotation.y += delta * 0.055;
    points.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={INK}
        size={0.018}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
      />
    </points>
  );
}

/** Faint wireframe icosahedron that counter-rotates against the particle shell. */
function Lattice() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y -= delta * 0.025;
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.72, 2]} />
      <meshBasicMaterial color={INK} wireframe transparent opacity={0.22} />
    </mesh>
  );
}

/**
 * A small sphere that travels along a tilted ring, like a proposal moving through the
 * governance lifecycle. Three of them sit on different orbits.
 */
function OrbitNode({
  radius,
  speed,
  tilt,
  offset,
  size,
}: {
  radius: number;
  speed: number;
  tilt: [number, number, number];
  offset: number;
  size: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const angle = state.clock.elapsedTime * speed + offset;
    mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  });

  return (
    <group rotation={tilt}>
      <mesh ref={ref}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.95} />
      </mesh>
    </group>
  );
}

function OrbitRing({ radius, tilt }: { radius: number; tilt: [number, number, number] }) {
  const points = useMemo(() => {
    const segments = 128;
    const array = new Float32Array((segments + 1) * 3);
    for (let index = 0; index <= segments; index += 1) {
      const angle = (index / segments) * Math.PI * 2;
      array[index * 3] = Math.cos(angle) * radius;
      array[index * 3 + 1] = Math.sin(angle) * radius;
      array[index * 3 + 2] = 0;
    }
    return array;
  }, [radius]);

  return (
    <group rotation={tilt}>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={INK} transparent opacity={0.3} />
      </line>
    </group>
  );
}

/** Hatched core, drawn as a faint solid so the wireframe has something to sit on. */
function CoreGlow() {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.9) * 0.03;
    mesh.scale.setScalar(pulse);
  });

  return (
    <mesh ref={ref} position={[0, 0, -0.4]}>
      <sphereGeometry args={[0.92, 32, 32]} />
      <meshBasicMaterial color={ACCENT} transparent opacity={0.06} />
    </mesh>
  );
}

/**
 * Eases the whole group toward the pointer so the orb feels connected to the cursor
 * without ever jumping. Runs on the render loop, not on React state.
 */
function PointerParallax({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const damp = Math.min(1, delta * 2.4);
    node.rotation.y += (pointer.x * 0.32 - node.rotation.y) * damp;
    node.rotation.x += (-pointer.y * 0.22 - node.rotation.x) * damp;
  });

  return <group ref={group}>{children}</group>;
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.3], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <PointerParallax>
        <CoreGlow />
        <ParticleShell />
        <Lattice />
        <OrbitRing radius={2.02} tilt={[Math.PI / 2.6, 0.32, 0]} />
        <OrbitRing radius={2.24} tilt={[Math.PI / 1.9, -0.5, 0.4]} />
        <OrbitNode
          radius={2.02}
          speed={0.42}
          tilt={[Math.PI / 2.6, 0.32, 0]}
          offset={0}
          size={0.032}
        />
        <OrbitNode
          radius={2.24}
          speed={-0.31}
          tilt={[Math.PI / 1.9, -0.5, 0.4]}
          offset={Math.PI * 0.7}
          size={0.026}
        />
        <OrbitNode
          radius={2.24}
          speed={-0.31}
          tilt={[Math.PI / 1.9, -0.5, 0.4]}
          offset={Math.PI * 1.4}
          size={0.02}
        />
      </PointerParallax>
    </Canvas>
  );
}
