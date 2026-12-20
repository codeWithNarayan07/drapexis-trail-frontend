"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { useRef } from "react";
import type * as THREE from "three";

const COLOR_MAP: Record<string, string> = {
  onyx: "#1A1A1D",
  "matte black": "#18181A",
  charcoal: "#2D2D30",
  graphite: "#3A3B3E",
  ivory: "#F2EDE4",
  bone: "#E8E1D5",
  cream: "#F4EFE6",
  cloud: "#E9ECEF",
  sand: "#CBB89D",
  oatmeal: "#D6CBB8",
  stone: "#A9A297",
  camel: "#B68A5A",
  tan: "#A67649",
  "antique brass": "#B89768",
  champagne: "#C8A97E",
  gold: "#C8A97E",
  sage: "#7D8F7F",
  olive: "#5C664C",
  mint: "#9CBAA9",
  crimson: "#8E262E",
  terracotta: "#B05A45",
  blush: "#D9A7A7",
  rose: "#C48A95",
  lavender: "#A99BC2",
  navy: "#1F2B40",
  indigo: "#324566",
  sky: "#8EAEC7",
  slate: "#596573",
  silver: "#C9CDD1",
  espresso: "#3B2820",
  ochre: "#C49142",
  natural: "#DDD2C2",
  unscented: "#E5DDD0",
};

function resolveHex(colorName?: string) {
  if (!colorName) return "#1A1A1D";
  return COLOR_MAP[colorName.trim().toLowerCase()] || "#C8A97E";
}

function CategoryModel({ category, hex }: { category: string; hex: string }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 1.1) * 0.05;
    }
  });

  if (category === "electronics") {
    // Sleek Over-Ear Luxury Headphones
    return (
      <group ref={groupRef}>
        <mesh position={[0, 0.35, 0]}>
          <torusGeometry args={[0.88, 0.085, 20, 64, Math.PI]} />
          <meshPhysicalMaterial
            color={hex}
            roughness={0.28}
            metalness={0.55}
            clearcoat={0.7}
          />
        </mesh>
        {/* Left & Right Earcups */}
        {[-0.86, 0.86].map((x, idx) => (
          <group
            key={idx}
            position={[x, -0.05, 0]}
            rotation={[0, 0, idx === 0 ? 0.14 : -0.14]}
          >
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.42, 0.42, 0.24, 36]} />
              <meshPhysicalMaterial
                color={hex}
                roughness={0.22}
                metalness={0.6}
                clearcoat={0.85}
              />
            </mesh>
            <mesh
              position={[idx === 0 ? -0.13 : 0.13, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.3, 0.3, 0.04, 36]} />
              <meshStandardMaterial
                color="#C8A97E"
                metalness={0.95}
                roughness={0.18}
              />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (category === "beauty") {
    // Luxury Glass & Gold Eau de Parfum / Serum Bottle
    return (
      <group ref={groupRef}>
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.56, 0.6, 1.38, 36]} />
          <meshPhysicalMaterial
            color={hex}
            roughness={0.14}
            metalness={0.1}
            transmission={0.35}
            thickness={0.8}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.24, 32]} />
          <meshStandardMaterial
            color="#C8A97E"
            metalness={0.95}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.34, 32]} />
          <meshPhysicalMaterial
            color="#141416"
            roughness={0.2}
            metalness={0.5}
            clearcoat={0.9}
          />
        </mesh>
      </group>
    );
  }

  if (category === "footwear-accessories") {
    // Sculpted Minimalist Timepiece
    return (
      <group ref={groupRef} rotation={[0.2, -0.3, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.16, 48]} />
          <meshStandardMaterial
            color="#C8A97E"
            metalness={0.94}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.63, 0.63, 0.02, 48]} />
          <meshPhysicalMaterial
            color={hex}
            roughness={0.15}
            metalness={0.25}
            clearcoat={1}
          />
        </mesh>
        {/* Top & Bottom Straps */}
        <mesh position={[0, 1.02, -0.02]}>
          <boxGeometry args={[0.42, 0.78, 0.09]} />
          <meshStandardMaterial color={hex} roughness={0.6} />
        </mesh>
        <mesh position={[0, -1.02, -0.02]}>
          <boxGeometry args={[0.42, 0.78, 0.09]} />
          <meshStandardMaterial color={hex} roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (category === "home-kitchen") {
    // Architectural Ceramic Vessel + Brass Halo
    return (
      <group ref={groupRef}>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.38, 0.62, 1.45, 40]} />
          <meshPhysicalMaterial
            color={hex}
            roughness={0.45}
            metalness={0.08}
            clearcoat={0.35}
          />
        </mesh>
        <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.035, 16, 48]} />
          <meshStandardMaterial
            color="#C8A97E"
            metalness={0.94}
            roughness={0.2}
          />
        </mesh>
      </group>
    );
  }

  // Default: Atelier Fashion Display Monolith & Gold Frame
  return (
    <group ref={groupRef}>
      <mesh>
        <boxGeometry args={[1.15, 1.48, 0.38]} />
        <meshPhysicalMaterial
          color={hex}
          roughness={0.42}
          metalness={0.18}
          clearcoat={0.4}
        />
      </mesh>
      <mesh position={[0, 0.76, 0]}>
        <torusGeometry args={[0.34, 0.038, 16, 48, Math.PI]} />
        <meshStandardMaterial
          color="#C8A97E"
          metalness={0.94}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.38, 0.012, 16, 80]} />
        <meshStandardMaterial
          color="#C8A97E"
          metalness={0.94}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export default function Product3DViewer({
  category,
  colorName,
}: {
  category: string;
  colorName?: string;
  label?: string;
}) {
  const hex = resolveHex(colorName);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 4.1], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={2.2}
          color="#FFF6E8"
        />
        <pointLight position={[-4, -2, 3]} intensity={1.2} color="#C8A97E" />
        <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.2}>
          <CategoryModel category={category} hex={hex} />
        </Float>
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.55}
          blur={2.4}
          color="#000000"
        />
        <Sparkles
          count={28}
          scale={4.2}
          size={1.5}
          speed={0.25}
          opacity={0.4}
          color="#DFC094"
        />
        <Environment preset="city" />
        <OrbitControls
          enablePan={false}
          minDistance={2.6}
          maxDistance={6.2}
          autoRotate
          autoRotateSpeed={1.6}
        />
      </Canvas>
    </div>
  );
}
