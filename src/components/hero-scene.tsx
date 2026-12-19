"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows, Environment } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { Group } from "three";

function Bag() {
  const ref = useRef<Group>(null);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.25;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    }
  });

  return (
    <group position={[-1.45, 0.25, 0]} scale={0.72}>
      <Float speed={1.2} rotationIntensity={0.16} floatIntensity={0.45}>
        <group ref={ref}>
          <mesh castShadow>
            <boxGeometry args={[1.15, 1.45, 0.36]} />
            <meshStandardMaterial
              color="#b6a27e"
              roughness={0.65}
              metalness={0.05}
            />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <torusGeometry args={[0.32, 0.045, 12, 32, Math.PI]} />
            <meshStandardMaterial color="#4a5548" roughness={0.5} />
          </mesh>
        </group>
        <mesh position={[0.72, -0.38, 0.22]}>
          <sphereGeometry args={[0.32, 32, 32]} />
          <meshStandardMaterial
            color="#788b7b"
            roughness={0.35}
            metalness={0.1}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  const [staticMode, setStaticMode] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(max-width: 640px), (prefers-reduced-motion: reduce)",
    );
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
          inset: "8% 0",
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 30% 45%, #c4cfbf 0, transparent 58%)",
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: 0.94,
        zIndex: 2,
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <Bag />
        <ContactShadows position={[-1.45, -1.1, 0]} opacity={0.2} blur={2.2} />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
