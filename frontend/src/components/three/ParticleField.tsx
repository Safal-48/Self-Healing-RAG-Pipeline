"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface PacketProps {
  radius: number;
  speed: number;
  color: string;
  angleOffset: number;
  incline: number;
}

function OrbitingPacket({ radius, speed, color, angleOffset, incline }: PacketProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    const theta = time * speed + angleOffset;
    
    // Orbital coordinates
    const x = radius * Math.cos(theta);
    const z = radius * Math.sin(theta);
    
    // Apply orbital inclination
    const y = x * Math.sin(incline);
    const projectedX = x * Math.cos(incline);

    meshRef.current.position.set(projectedX, y, z);
    
    // Pulsing size effect
    const scale = 1 + Math.sin(time * 6 + angleOffset) * 0.15;
    meshRef.current.scale.setScalar(scale);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.18, 16, 16]} />
      <meshBasicMaterial 
        color={color} 
        transparent 
        opacity={0.9} 
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

interface ParticleFieldProps {
  count?: number;
  shape?: "galaxy" | "sphere" | "torus";
}

export default function ParticleField({ count = 1800, shape = "galaxy" }: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate targets for morphing: Galaxy, Sphere, and Torus
  const [galaxyPositions, spherePositions, torusPositions, colors, sizes] = useMemo(() => {
    const gal = new Float32Array(count * 3);
    const sph = new Float32Array(count * 3);
    const tor = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);

    const cyan = new THREE.Color("#06b6d4");
    const violet = new THREE.Color("#8b5cf6");
    const emerald = new THREE.Color("#10b981");

    for (let i = 0; i < count; i++) {
      // 1. Galaxy target formula (Double-armed spiral galaxy)
      const rGal = Math.pow(Math.random(), 2) * 22 + 2;
      const arms = 2;
      const armIdx = i % arms;
      const spin = 0.5;
      const armAngle = (armIdx * Math.PI * 2) / arms;
      const thetaGal = armAngle + rGal * spin + (Math.random() - 0.5) * 1.5 / (rGal * 0.1 + 1);
      const verticalThickness = 3.0 * Math.exp(-rGal * 0.12);
      const yGal = (Math.random() - 0.5) * verticalThickness;

      gal[i * 3] = rGal * Math.sin(thetaGal);
      gal[i * 3 + 1] = yGal;
      gal[i * 3 + 2] = rGal * Math.cos(thetaGal);

      // 2. Sphere target formula (Spherical cloud volume)
      const u = Math.random();
      const v = Math.random();
      const thetaSph = u * 2.0 * Math.PI;
      const phiSph = Math.acos(2.0 * v - 1.0);
      const rSph = Math.cbrt(Math.random()) * 13;

      sph[i * 3] = rSph * Math.sin(phiSph) * Math.sin(thetaSph);
      sph[i * 3 + 1] = rSph * Math.sin(phiSph) * Math.cos(thetaSph);
      sph[i * 3 + 2] = rSph * Math.cos(phiSph);

      // 3. Torus target formula (Cybernetic donut ring)
      const R_tor = 12; // major
      const r_tor = 2.8; // minor
      const u_tor = Math.random() * Math.PI * 2;
      const v_tor = Math.random() * Math.PI * 2;

      tor[i * 3] = (R_tor + r_tor * Math.cos(v_tor)) * Math.cos(u_tor);
      tor[i * 3 + 1] = r_tor * Math.sin(v_tor);
      tor[i * 3 + 2] = (R_tor + r_tor * Math.cos(v_tor)) * Math.sin(u_tor);

      // Shared color mappings
      const mixRatio = rGal / 24;
      const particleColor = new THREE.Color();
      
      if (mixRatio < 0.25) {
        particleColor.copy(cyan).lerp(new THREE.Color("#ffffff"), 1.0 - mixRatio * 4);
      } else if (mixRatio < 0.7) {
        particleColor.copy(cyan).lerp(violet, (mixRatio - 0.25) * 2.2);
      } else {
        particleColor.copy(violet).lerp(emerald, Math.min(1.0, (mixRatio - 0.7) * 3));
      }

      col[i * 3] = particleColor.r;
      col[i * 3 + 1] = particleColor.g;
      col[i * 3 + 2] = particleColor.b;

      sz[i] = 0.08 + Math.random() * 0.16;
    }

    return [gal, sph, tor, col, sz];
  }, [count]);

  // Generate 6 Orbiting Data Packets on different orbits
  const packets = useMemo<PacketProps[]>(() => [
    { radius: 6, speed: 0.8, color: "#ffffff", angleOffset: 0, incline: 0.2 },
    { radius: 10, speed: -0.6, color: "#06b6d4", angleOffset: Math.PI / 3, incline: -0.3 },
    { radius: 14, speed: 0.5, color: "#8b5cf6", angleOffset: Math.PI, incline: 0.4 },
    { radius: 18, speed: -0.4, color: "#10b981", angleOffset: Math.PI * 1.5, incline: -0.15 },
    { radius: 22, speed: 0.35, color: "#f43f5e", angleOffset: Math.PI * 0.5, incline: 0.25 },
    { radius: 12, speed: 0.7, color: "#f59e0b", angleOffset: Math.PI * 0.8, incline: -0.4 }
  ], []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();

    // Constant orbital galactic rotation
    pointsRef.current.rotation.y = time * 0.04;
    
    // Parallax mouse follow
    const targetX = state.pointer.x * 2.5;
    const targetY = state.pointer.y * 2.5;
    
    pointsRef.current.position.x += (targetX - pointsRef.current.position.x) * 0.04;
    pointsRef.current.position.y += (targetY - pointsRef.current.position.y) * 0.04;

    // Smooth position interpolation (morphing shapes lerp)
    const posAttr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const array = posAttr.array as Float32Array;

    let targetArray = galaxyPositions;
    if (shape === "sphere") {
      targetArray = spherePositions;
    } else if (shape === "torus") {
      targetArray = torusPositions;
    }

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      array[idx] += (targetArray[idx] - array[idx]) * 0.045;
      array[idx + 1] += (targetArray[idx + 1] - array[idx + 1]) * 0.045;
      array[idx + 2] += (targetArray[idx + 2] - array[idx + 2]) * 0.045;
    }

    posAttr.needsUpdate = true;
  });

  return (
    <group>
      {/* Central Morphing Points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[galaxyPositions.slice(), 3]} // Clone initial galaxy positions
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.16}
          vertexColors
          transparent
          opacity={0.65}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Orbiting Satellite Data Packets */}
      {packets.map((packet, idx) => (
        <OrbitingPacket
          key={idx}
          radius={packet.radius}
          speed={packet.speed}
          color={packet.color}
          angleOffset={packet.angleOffset}
          incline={packet.incline}
        />
      ))}
    </group>
  );
}
