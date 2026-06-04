"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Node {
  position: THREE.Vector3;
  basePosition: THREE.Vector3;
  phase: number;
  speed: number;
  size: number;
  color: THREE.Color;
}

export default function NeuralNetwork({ nodeCount = 45, connectionDistance = 7 }) {
  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Generate nodes with distinct properties
  const nodes = useMemo<Node[]>(() => {
    const list: Node[] = [];
    const cyan = new THREE.Color("#06b6d4");
    const violet = new THREE.Color("#8b5cf6");

    for (let i = 0; i < nodeCount; i++) {
      // Place nodes in a medium-sized sphere shell/volume
      const x = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 15;
      const z = (Math.random() - 0.5) * 15;
      const vec = new THREE.Vector3(x, y, z);
      
      list.push({
        position: vec.clone(),
        basePosition: vec.clone(),
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.0,
        size: 0.12 + Math.random() * 0.18,
        color: Math.random() > 0.4 ? cyan : violet,
      });
    }
    return list;
  }, [nodeCount]);

  // Pre-allocate buffer for connecting lines
  const maxLines = (nodeCount * (nodeCount - 1)) / 2;
  const linePositions = useMemo(() => new Float32Array(maxLines * 2 * 3), [maxLines]);
  const lineColors = useMemo(() => new Float32Array(maxLines * 2 * 3), [maxLines]);

  // Temporary Object3D for setting matrix properties of InstancedMesh
  const tempObj = useMemo(() => new THREE.Object3D(), []);

  // Initialize InstancedMesh colors once
  useEffect(() => {
    if (!meshRef.current) return;
    nodes.forEach((node, idx) => {
      meshRef.current!.setColorAt(idx, node.color);
    });
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [nodes]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!groupRef.current || !lineRef.current || !meshRef.current) return;

    // 1. Move/animate individual nodes and update their InstancedMesh matrices
    nodes.forEach((node, idx) => {
      // Add multiple sine wave offsets for organic fluid motion
      const offsetX = Math.sin(time * node.speed + node.phase) * 0.8;
      const offsetY = Math.cos(time * node.speed * 0.8 + node.phase) * 0.8;
      const offsetZ = Math.sin(time * node.speed * 1.2 + node.phase) * 0.6;
      
      node.position.copy(node.basePosition);
      node.position.x += offsetX;
      node.position.y += offsetY;
      node.position.z += offsetZ;

      // Animate size of nodes (pulsing neon node effect)
      const sizePulse = node.size * (1 + Math.sin(time * 3 + node.phase) * 0.15);

      tempObj.position.copy(node.position);
      tempObj.scale.setScalar(sizePulse);
      tempObj.updateMatrix();
      meshRef.current!.setMatrixAt(idx, tempObj.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;

    // 2. Build the dynamic connections list based on proximity
    let lineIdx = 0;
    const geometry = lineRef.current.geometry;
    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const colAttr = geometry.getAttribute("color") as THREE.BufferAttribute;

    for (let i = 0; i < nodeCount; i++) {
      const nodeA = nodes[i];
      for (let j = i + 1; j < nodeCount; j++) {
        const nodeB = nodes[j];
        const dist = nodeA.position.distanceTo(nodeB.position);

        if (dist < connectionDistance) {
          // Add connection line segment
          const baseIdx = lineIdx * 6;
          
          // Node A position
          linePositions[baseIdx] = nodeA.position.x;
          linePositions[baseIdx + 1] = nodeA.position.y;
          linePositions[baseIdx + 2] = nodeA.position.z;

          // Node B position
          linePositions[baseIdx + 3] = nodeB.position.x;
          linePositions[baseIdx + 4] = nodeB.position.y;
          linePositions[baseIdx + 5] = nodeB.position.z;

          // Compute transparency based on distance (fades out when nodes separate)
          const alpha = 1.0 - dist / connectionDistance;
          
          // Color segment
          const colorBase = lineIdx * 6;
          const mixCol = nodeA.color.clone().lerp(nodeB.color, 0.5);
          
          // Multiply colors by alpha to simulate opacity gradient
          lineColors[colorBase] = mixCol.r * alpha * 0.65;
          lineColors[colorBase + 1] = mixCol.g * alpha * 0.65;
          lineColors[colorBase + 2] = mixCol.b * alpha * 0.65;
          
          lineColors[colorBase + 3] = mixCol.r * alpha * 0.65;
          lineColors[colorBase + 4] = mixCol.g * alpha * 0.65;
          lineColors[colorBase + 5] = mixCol.b * alpha * 0.65;

          lineIdx++;
        }
      }
    }

    // Update geometry buffer
    posAttr.copyArray(linePositions);
    colAttr.copyArray(lineColors);
    
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    
    geometry.setDrawRange(0, lineIdx * 2);

    // 3. Smoothly follow user mouse with small group offset
    const targetRotX = state.pointer.y * 0.15;
    const targetRotY = state.pointer.x * 0.2;
    
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.05;
    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.05;
    
    // Slow self-rotation for dynamic baseline
    groupRef.current.rotation.z = time * 0.015;
  });

  return (
    <group ref={groupRef}>
      {/* Connected Lines segments */}
      <lineSegments ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[lineColors, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          linewidth={1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Floating physical node meshes rendered via InstancedMesh for 60 FPS performance */}
      <instancedMesh ref={meshRef} args={[null as any, null as any, nodeCount]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
