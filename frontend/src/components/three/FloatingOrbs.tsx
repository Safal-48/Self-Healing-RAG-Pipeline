"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface OrbProps {
  position: [number, number, number];
  color: string;
  size: number;
  speed: number;
  offset: number;
}

function Orb({ position, color, size, speed, offset }: OrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Smooth floating animation
    meshRef.current.position.y = position[1] + Math.sin(time * speed + offset) * 2.5;
    meshRef.current.position.x = position[0] + Math.cos(time * speed * 0.7 + offset) * 1.5;
    
    // Slow breathing scale
    const scale = 1 + Math.sin(time * 0.5 + offset) * 0.1;
    meshRef.current.scale.set(scale, scale, scale);
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[size, 64, 64]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0.1}
        metalness={0.1}
        clearcoat={1.0}
        clearcoatRoughness={0.1}
        transmission={0.6} // Translucent glass effect
        thickness={1.5}
        ior={1.2}
        transparent
        opacity={0.3}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function FloatingOrbs() {
  const orbsData = useMemo(() => [
    {
      position: [-10, 6, -12] as [number, number, number],
      color: "#06b6d4", // Cyan
      size: 4.5,
      speed: 0.25,
      offset: 0,
    },
    {
      position: [12, -5, -15] as [number, number, number],
      color: "#8b5cf6", // Violet
      size: 6.0,
      speed: 0.18,
      offset: Math.PI / 3,
    },
    {
      position: [-2, -8, -10] as [number, number, number],
      color: "#10b981", // Emerald
      size: 3.5,
      speed: 0.35,
      offset: Math.PI * 1.5,
    }
  ], []);

  return (
    <group>
      {orbsData.map((orb, idx) => (
        <Orb
          key={idx}
          position={orb.position}
          color={orb.color}
          size={orb.size}
          speed={orb.speed}
          offset={orb.offset}
        />
      ))}
    </group>
  );
}
