"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useState, useRef, useMemo } from "react";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { 
  Database, 
  HelpCircle, 
  Settings, 
  Activity, 
  TrendingUp, 
  Check, 
  X,
  RefreshCw,
  Search,
  BookOpen
} from "lucide-react";

interface NodeData {
  id: string;
  label: string;
  pos: THREE.Vector3;
  color: string;
  description: string;
  status: "success" | "healing" | "neutral" | "error";
  icon: any;
}

interface ConnectionData {
  from: string;
  to: string;
  color: string;
  label?: string;
  flowDirection?: "forward" | "loop";
}

interface PacketData {
  id: number;
  fromNode: NodeData;
  toNode: NodeData;
  progress: number;
  speed: number;
}

// Subcomponent to render a glowing 3D connection line with traveling packets
function Edge({ from, to, color, label }: { from: THREE.Vector3; to: THREE.Vector3; color: string; label?: string }) {
  const lineRef = useRef<any>(null);
  const packetRef = useRef<THREE.Mesh>(null);
  
  // Calculate connection vector details
  const points = useMemo(() => [from, to], [from, to]);
  const middlePoint = useMemo(() => new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5), [from, to]);

  useFrame((state) => {
    if (!packetRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Cycle the packet progress (0 to 1) along the vector
    const progress = (time * 0.4) % 1.0;
    packetRef.current.position.lerpVectors(from, to, progress);
    
    // Pulse packet size
    const scale = 0.2 + Math.sin(time * 8) * 0.05;
    packetRef.current.scale.set(scale, scale, scale);
  });

  return (
    <group>
      {/* Line Segment edge */}
      <line ref={lineRef}>
        <bufferGeometry>
          <float32BufferAttribute
            attach="attributes-position"
            args={[new Float32Array([from.x, from.y, from.z, to.x, to.y, to.z]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.35} linewidth={2} />
      </line>

      {/* Connection Label (If any) */}
      {label && (
        <Html position={[middlePoint.x, middlePoint.y + 0.3, middlePoint.z]} center pointerEvents="none">
          <div className="px-2 py-0.5 rounded bg-black/80 border border-white/10 text-[9px] font-mono text-zinc-400 uppercase select-none">
            {label}
          </div>
        </Html>
      )}

      {/* Traveling Data Packet sphere */}
      <mesh ref={packetRef}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

// Subcomponent to render a pulsing interactive 3D node
function Node({ node, onHover }: { node: NodeData; onHover: (n: NodeData | null) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const Icon = node.icon;

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Slow node rotations
    meshRef.current.rotation.y = time * 0.4;
    meshRef.current.rotation.x = time * 0.2;

    // Pulse size wave
    const pulse = 1 + Math.sin(time * 2.5 + node.pos.y) * 0.04;
    const targetScale = hovered ? 1.25 * pulse : pulse;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  // Pick border/glow color based on node type
  const glowColor = hovered 
    ? node.color 
    : node.status === "success" 
      ? "#10b981" 
      : node.status === "healing" 
        ? "#8b5cf6" 
        : node.status === "error"
          ? "#f43f5e"
          : "#06b6d4";

  return (
    <group position={node.pos}>
      {/* Node mesh (rounded cube shape proxy) */}
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(node);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = "default";
        }}
      >
        <boxGeometry args={[1.3, 1.3, 1.3]} />
        <meshStandardMaterial
          color={node.color}
          roughness={0.2}
          metalness={0.8}
          emissive={glowColor}
          emissiveIntensity={hovered ? 1.5 : 0.25}
        />
      </mesh>

      {/* HTML Icon & Label Overlay */}
      <Html position={[0, 0, 0.9]} center pointerEvents="none">
        <div className={`p-1.5 rounded-lg border bg-black/95 text-white flex items-center justify-center transition-all ${
          hovered ? "border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] scale-110" : "border-white/10"
        }`}>
          <Icon className="w-4 h-4" />
        </div>
      </Html>

      {/* Node Label Text */}
      <Html position={[0, -1.1, 0]} center pointerEvents="none">
        <div className="text-[11px] font-sans font-bold tracking-wide text-zinc-300 whitespace-nowrap bg-black/60 px-2 py-0.5 rounded border border-white/5 uppercase select-none">
          {node.label}
        </div>
      </Html>
    </group>
  );
}

// Main Viewport Canvas Component
export default function PipelineWorkflow3D() {
  const [activeNode, setActiveNode] = useState<NodeData | null>(null);

  // Nodes position coordinate layout
  const nodes = useMemo<NodeData[]>(() => [
    {
      id: "query",
      label: "User Query",
      pos: new THREE.Vector3(0, 7.5, 0),
      color: "#0284c7",
      description: "Original user text request is received by the application API endpoint.",
      status: "neutral",
      icon: HelpCircle
    },
    {
      id: "retrieve",
      label: "Retrieve Documents",
      pos: new THREE.Vector3(0, 4.0, 0),
      color: "#06b6d4",
      description: "Queries ChromaDB vectors using search embeddings to retrieve contextual document chunks.",
      status: "neutral",
      icon: Database
    },
    {
      id: "generate",
      label: "Generate Answer",
      pos: new THREE.Vector3(0, 0.5, 0),
      color: "#d946ef",
      description: "Contextual prompt is evaluated by OpenAI/Gemini to construct a drafted response.",
      status: "neutral",
      icon: Settings
    },
    {
      id: "critic",
      label: "Critic Evaluation",
      pos: new THREE.Vector3(0, -3.0, 0),
      color: "#8b5cf6",
      description: "Assesses relevance grounding and outputs scores. Cross-references references.",
      status: "healing",
      icon: Activity
    },
    {
      id: "decision",
      label: "Decision Node",
      pos: new THREE.Vector3(0, -6.5, 0),
      color: "#eab308",
      description: "Routes control flow depending on whether the critic score meets accuracy threshold config.",
      status: "healing",
      icon: TrendingUp
    },
    {
      id: "return",
      label: "Return Answer",
      pos: new THREE.Vector3(5.0, -6.5, 0),
      color: "#10b981",
      description: "Answer validated successfully and returned back to the user query interface.",
      status: "success",
      icon: Check
    },
    {
      id: "reretrieve",
      label: "Re-Retrieve",
      pos: new THREE.Vector3(-5.0, 4.0, 0),
      color: "#f43f5e",
      description: "Failed validation triggers semantic query rewriting to index fresh vectors.",
      status: "error",
      icon: Search
    },
    {
      id: "regenerate",
      label: "Regenerate",
      pos: new THREE.Vector3(-5.0, 0.5, 0),
      color: "#ec4899",
      description: "Submits refined contextual prompts for second generation round.",
      status: "healing",
      icon: RefreshCw
    },
    {
      id: "recritique",
      label: "Re-Critique",
      pos: new THREE.Vector3(-5.0, -3.0, 0),
      color: "#a855f7",
      description: "Re-grades updated LLM answers against newly fetched contexts.",
      status: "healing",
      icon: BookOpen
    }
  ], []);

  // Connections mapping nodes
  const connections = useMemo<ConnectionData[]>(() => [
    { from: "query", to: "retrieve", color: "#06b6d4" },
    { from: "retrieve", to: "generate", color: "#d946ef" },
    { from: "generate", to: "critic", color: "#8b5cf6" },
    { from: "critic", to: "decision", color: "#eab308" },
    
    // Pass Branch
    { from: "decision", to: "return", color: "#10b981", label: "Pass" },
    
    // Fail Loop Branch
    { from: "decision", to: "recritique", color: "#f43f5e", label: "Fail" },
    { from: "recritique", to: "regenerate", color: "#ec4899" },
    { from: "regenerate", to: "reretrieve", color: "#a855f7" },
    { from: "reretrieve", to: "retrieve", color: "#06b6d4", label: "Retry" }
  ], []);

  // Convert Node IDs to actual positions helper
  const getNodePos = (id: string) => {
    return nodes.find((n) => n.id === id)?.pos || new THREE.Vector3(0, 0, 0);
  };

  return (
    <div className="w-full h-[600px] border border-white/5 bg-black/40 backdrop-blur-md rounded-2xl relative overflow-hidden shadow-2xl">
      
      {/* 3D Scene Viewer */}
      <Canvas camera={{ position: [0, 0, 16], fov: 60 }} gl={{ antialias: true }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#06b6d4" />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#8b5cf6" />
        
        <group position={[0, -0.5, 0]}>
          {/* Edges */}
          {connections.map((edge, idx) => (
            <Edge
              key={idx}
              from={getNodePos(edge.from)}
              to={getNodePos(edge.to)}
              color={edge.color}
              label={edge.label}
            />
          ))}

          {/* Nodes */}
          {nodes.map((node) => (
            <Node
              key={node.id}
              node={node}
              onHover={setActiveNode}
            />
          ))}
        </group>

        {/* Orbit Controls (Zoom, Pan restricted angles) */}
        <OrbitControls 
          enableZoom={true} 
          enablePan={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2} 
          minPolarAngle={Math.PI / 3}
          minDistance={10}
          maxDistance={22}
        />
      </Canvas>

      {/* Floating Info HUD Overlay (Static Tooltip on top left) */}
      <div className="absolute top-6 left-6 max-w-sm pointer-events-none z-20">
        <div className="glass-panel p-4 rounded-xl border border-white/10 shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h4 className="font-mono text-xs text-cyan-400 font-bold uppercase tracking-wider">
              Logical Inspector
            </h4>
          </div>
          {activeNode ? (
            <div>
              <h3 className="text-white font-bold text-sm mb-1">{activeNode.label}</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                {activeNode.description}
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Status:</span>
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  activeNode.status === "success" 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : activeNode.status === "healing"
                      ? "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                      : activeNode.status === "error"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                }`}>
                  {activeNode.status}
                </span>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-white font-bold text-sm mb-1">Aegis Corrective Graph</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Hover over any node in the 3D flowchart space to inspect its algorithmic parameters and routing properties.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Drag instructions on bottom */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-20">
        <div className="px-4 py-1.5 rounded-full bg-black/60 border border-white/5 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
          Drag to Rotate &bull; Scroll to Zoom
        </div>
      </div>
    </div>
  );
}
