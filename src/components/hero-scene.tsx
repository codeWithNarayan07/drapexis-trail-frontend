"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Sparkles,
} from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function LuxurySculpture() {
  const root = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (root.current) {
      // Smooth cursor tracking + gentle idle rotation
      const targetY = state.pointer.x * 0.55 + t * 0.22;
      const targetX = -state.pointer.y * 0.28 + Math.sin(t * 0.6) * 0.06;
      root.current.rotation.y = THREE.MathUtils.lerp(
        root.current.rotation.y,
        targetY,
        0.06,
      );
      root.current.rotation.x = THREE.MathUtils.lerp(
        root.current.rotation.x,
        targetX,
        0.06,
      );
    }
    if (ringA.current) {
      ringA.current.rotation.z += delta * 0.22;
      ringA.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.15;
    }
    if (ringB.current) {
      ringB.current.rotation.y -= delta * 0.18;
      ringB.current.rotation.z = -Math.PI / 4 + Math.cos(t * 0.35) * 0.12;
    }
  });

  return (
    <group position={[0.25, 0.05, 0]}>
      <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.45}>
        <group ref={root}>
          {/* Sculpted Obsidian Luxury Tote / Monolith */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.38, 1.62, 0.48]} />
            <meshPhysicalMaterial
              color="#141416"
              roughness={0.22}
              metalness={0.35}
              clearcoat={0.9}
              clearcoatRoughness={0.15}
            />
          </mesh>
          {/* Champagne Gold Top Trim */}
          <mesh position={[0, 0.78, 0]}>
            <boxGeometry args={[1.41, 0.07, 0.51]} />
            <meshStandardMaterial
              color="#C8A97E"
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          {/* Gold Clasp Medallion */}
          <mesh position={[0, 0.15, 0.25]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color="#DFC094"
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>
          {/* Sculpted Gold Handle */}
          <mesh position={[0, 0.84, 0]}>
            <torusGeometry args={[0.38, 0.042, 16, 48, Math.PI]} />
            <meshStandardMaterial
              color="#C8A97E"
              metalness={0.92}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Orbital Gold Rings */}
        <mesh ref={ringA} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.65, 0.014, 16, 96]} />
          <meshStandardMaterial
            color="#C8A97E"
            metalness={0.95}
            roughness={0.18}
          />
        </mesh>
        <mesh ref={ringB} rotation={[-Math.PI / 4, -0.3, 0]}>
          <torusGeometry args={[1.95, 0.009, 16, 96]} />
          <meshStandardMaterial
            color="#8A7250"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>
      </Float>

      <Sparkles
        count={45}
        scale={5}
        size={1.8}
        speed={0.35}
        opacity={0.55}
        color="#DFC094"
      />
    </group>
  );
}

export default function HeroScene() {
  const [staticMode, setStaticMode] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStaticMode(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (staticMode) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 60% 45%, rgba(200,169,126,.22) 0%, transparent 60%)",
        }}
      />
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.1, 5.4], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[4, 5, 5]}
          intensity={2.4}
          color="#FFF3E0"
        />
        <pointLight position={[-4, -2, 3]} intensity={1.4} color="#C8A97E" />
        <LuxurySculpture />
        <ContactShadows
          position={[0.25, -1.65, 0]}
          opacity={0.55}
          blur={2.4}
          color="#000000"
        />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
