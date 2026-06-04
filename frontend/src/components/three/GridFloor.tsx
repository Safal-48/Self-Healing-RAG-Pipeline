"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Grid } from "@react-three/drei";

export default function GridFloor() {
  const gridRef = useRef<any>(null);

  useFrame((state) => {
    if (!gridRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Smoothly scroll the grid coordinates along the Z-axis to simulate movement
    gridRef.current.position.z = (time * 1.2) % 2.0;
  });

  return (
    <group position={[0, -9, 0]} rotation={[0, 0, 0]}>
      <Grid
        ref={gridRef}
        args={[100, 100]}
        cellSize={1.5}
        cellThickness={0.7}
        cellColor="#06b6d4"
        sectionSize={7.5}
        sectionThickness={1.2}
        sectionColor="#8b5cf6"
        fadeDistance={30}
        fadeStrength={1.5}
        infiniteGrid
      />
    </group>
  );
}
