"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";
import ParticleField from "./ParticleField";
import NeuralNetwork from "./NeuralNetwork";
import FloatingOrbs from "./FloatingOrbs";
import HolographicCubes from "./HolographicCubes";
import GridFloor from "./GridFloor";

function CameraController() {
  const targetCamPos = useRef(new THREE.Vector3(0, 0, 20));

  useFrame((state) => {
    // Smooth camera drift based on mouse
    const pointerX = state.pointer.x * 2.5;
    const pointerY = state.pointer.y * 2.5;
    
    targetCamPos.current.set(pointerX, pointerY, 21);
    state.camera.position.lerp(targetCamPos.current, 0.035);
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

// Undulating 3D Cybernetic terrain mesh overlay
function NeuralWaveGrid() {
  const pointsRef = useRef<THREE.Points>(null);
  
  const [positions, count] = useMemo(() => {
    const width = 45;
    const depth = 45;
    const segments = 40;
    const ptCount = (segments + 1) * (segments + 1);
    const pos = new Float32Array(ptCount * 3);
    
    let idx = 0;
    for (let i = 0; i <= segments; i++) {
      const x = (i / segments - 0.5) * width;
      for (let j = 0; j <= segments; j++) {
        const z = (j / segments - 0.5) * depth;
        pos[idx * 3] = x;
        pos[idx * 3 + 1] = 0; 
        pos[idx * 3 + 2] = z;
        idx++;
      }
    }
    
    return [pos, ptCount];
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    const posAttr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const array = posAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const x = array[i * 3];
      const z = array[i * 3 + 2];
      
      // Multi-sine undulating wave equation
      const distance = Math.sqrt(x * x + z * z);
      const wave = Math.sin(distance * 0.3 - time * 1.2) * 0.75 + Math.cos(x * 0.15 + time * 0.8) * 0.35;
      
      array[i * 3 + 1] = wave - 7.5; // Offset below elements
    }
    
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#06b6d4"
        transparent
        opacity={0.25}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

interface SceneProps {
  shape?: "galaxy" | "sphere" | "torus";
}

export default function Scene({ shape = "galaxy" }: SceneProps) {
  const [cyanThemeColor, setCyanThemeColor] = useState("#06b6d4");
  const [violetThemeColor, setVioletThemeColor] = useState("#8b5cf6");

  // Dynamically sync R3F canvas lights with tailwind theme CSS custom properties
  useEffect(() => {
    const updateThemeColors = () => {
      if (typeof window === "undefined") return;
      const rootStyles = getComputedStyle(document.documentElement);
      const cyan = rootStyles.getPropertyValue("--color-neon-cyan").trim();
      const violet = rootStyles.getPropertyValue("--color-neon-violet").trim();
      
      if (cyan) setCyanThemeColor(cyan);
      if (violet) setVioletThemeColor(violet);
    };

    updateThemeColors();
    const observer = new MutationObserver(updateThemeColors);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="fixed inset-0 -z-10 w-full h-full bg-[#030014] pointer-events-none">
      {/* Background radial gradient mesh */}
      <div className="absolute inset-0 gradient-mesh opacity-90" />
      
      {/* 3D Canvas rendering */}
      <Canvas
        camera={{ position: [0, 0, 20], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Depth Fog: distant elements fade out into space background */}
        <fog attach="fog" args={["#030014", 12, 30]} />
        
        <Suspense fallback={null}>
          {/* Lighting systems */}
          <ambientLight intensity={0.45} />
          <directionalLight position={[10, 15, 10]} intensity={1.5} />
          
          {/* Dynamic Theme Point Lights for bloom simulation */}
          <pointLight position={[-12, -8, -10]} color={cyanThemeColor} intensity={3.0} distance={25} />
          <pointLight position={[12, 8, -10]} color={violetThemeColor} intensity={3.0} distance={25} />
          <pointLight position={[0, 0, -5]} color="#10b981" intensity={1.5} distance={15} />

          {/* Ground Grid Floor */}
          <GridFloor />

          {/* Undulating Neural Terrain Grid */}
          <NeuralWaveGrid />
          
          {/* Orbs, Galaxies, Networks, and Shard Cubes */}
          <FloatingOrbs />
          <HolographicCubes />
          <ParticleField count={1500} shape={shape} />
          <NeuralNetwork nodeCount={42} connectionDistance={7} />
          
          {/* Interactive Camera Drift */}
          <CameraController />
        </Suspense>
      </Canvas>
    </div>
  );
}
