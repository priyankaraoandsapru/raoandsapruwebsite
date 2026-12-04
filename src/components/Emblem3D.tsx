"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

// The site's single 3D moment: a slowly turning champagne-gold film reel.
function Reel() {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.z -= dt * 0.25;
    ref.current.rotation.y = Math.sin(performance.now() / 4000) * 0.35;
  });
  const gold = { color: "#b39f79", metalness: 0.85, roughness: 0.32 } as const;
  return (
    <group ref={ref} position={[1.7, 0.1, 0]} scale={0.78} rotation={[0.2, 0, 0]}>
      <mesh>
        <torusGeometry args={[1.6, 0.07, 32, 128]} />
        <meshStandardMaterial {...gold} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.32, 0.05, 24, 64]} />
        <meshStandardMaterial {...gold} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0]}>
            <torusGeometry args={[0.36, 0.035, 16, 64]} />
            <meshStandardMaterial {...gold} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Emblem3D() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#f5f1e9" />
      <pointLight position={[-4, -2, 2]} intensity={18} color="#b39f79" />
      <Reel />
    </Canvas>
  );
}
