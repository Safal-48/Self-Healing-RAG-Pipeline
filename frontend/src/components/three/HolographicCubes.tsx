"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CubeProps {
  position: [number, number, number];
  size: number;
  color: string;
  speed: number;
  offset: number;
}

function HolographicCube({ position, size, color, speed, offset }: CubeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!groupRef.current || !meshRef.current || !wireframeRef.current) return;
    const time = state.clock.getElapsedTime();

    // 1. Slow orbital float rotation
    groupRef.current.position.y = position[1] + Math.sin(time * speed + offset) * 1.2;
    groupRef.current.position.x = position[0] + Math.cos(time * speed * 0.8 + offset) * 0.8;

    // 2. Rotations
    meshRef.current.rotation.x = time * 0.2 + offset;
    meshRef.current.rotation.y = time * 0.3 + offset;

    wireframeRef.current.rotation.x = -time * 0.15 + offset;
    wireframeRef.current.rotation.y = -time * 0.25 + offset;

    // 3. Holographic pulse scale
    const pulse = 1 + Math.sin(time * 3 + offset) * 0.03;
    meshRef.current.scale.set(pulse, pulse, pulse);
    wireframeRef.current.scale.set(pulse * 1.08, pulse * 1.08, pulse * 1.08); // Outer shield slightly larger
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Inner Translucent Glass Core */}
      <mesh ref={meshRef}>
        <boxGeometry args={[size, size, size]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.15}
          metalness={0.9}
          transmission={0.7}
          thickness={1.0}
          clearcoat={1.0}
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </mesh>

      {/* Outer Glowing Wireframe Shield */}
      <mesh ref={wireframeRef}>
        <boxGeometry args={[size, size, size]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function HolographicCubes() {
  const cubesData = useMemo(() => [
    {
      position: [-8, 4, -7] as [number, number, number],
      size: 1.4,
      color: "#06b6d4", // Cyan
      speed: 0.4,
      offset: 0,
    },
    {
      position: [9, -3, -8] as [number, number, number],
      size: 1.8,
      color: "#8b5cf6", // Violet
      speed: 0.3,
      offset: Math.PI / 4,
    },
    {
      position: [-7, -4, -6] as [number, number, number],
      size: 1.2,
      color: "#10b981", // Emerald
      speed: 0.5,
      offset: Math.PI,
    },
    {
      position: [7, 5, -9] as [number, number, number],
      size: 1.0,
      color: "#f43f5e", // Rose
      speed: 0.6,
      offset: Math.PI * 1.5,
    }
  ], []);

  return (
    <group>
      {cubesData.map((cube, idx) => (
        <HolographicCube
          key={idx}
          position={cube.position}
          size={cube.size}
          color={cube.color}
          speed={cube.speed}
          offset={cube.offset}
        />
      ))}
    </group>
  );
}
