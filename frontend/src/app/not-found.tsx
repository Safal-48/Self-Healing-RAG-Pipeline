"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertOctagon, ArrowLeft, Home } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";

// Import 3D background dynamically
const Scene = dynamic(() => import("@/components/three/Scene"), { ssr: false });

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#030014] text-[#f4f4f5] overflow-hidden px-6">
      {/* 3D background active on 404 */}
      <Scene />

      {/* Floating 404 Hologram Card */}
      <GlassCard 
        neonBorder="rose" 
        className="max-w-md w-full p-8 text-center flex flex-col items-center gap-6 z-10 border border-white/10 shadow-2xl"
        interactive={true}
      >
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center animate-pulse">
          <AlertOctagon className="w-8 h-8 text-rose-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-6xl font-mono font-extrabold tracking-tighter bg-gradient-to-r from-white via-rose-300 to-rose-500 bg-clip-text text-transparent">
            404
          </h1>
          <h2 className="text-lg font-bold text-zinc-200">
            Telemetry Lost
          </h2>
          <p className="text-zinc-500 text-xs leading-relaxed font-sans max-w-xs mx-auto">
            The requested pipeline coordinates do not exist or have been pruned from the vector index.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full mt-2">
          <Link href="/" className="flex-1">
            <NeonButton variant="outline" className="w-full justify-center py-2.5 font-bold text-xs">
              <Home className="w-4 h-4" />
              Home
            </NeonButton>
          </Link>
          <Link href="/playground" className="flex-1">
            <NeonButton variant="cyan" className="w-full justify-center py-2.5 font-bold text-xs">
              <ArrowLeft className="w-4 h-4" />
              Playground
            </NeonButton>
          </Link>
        </div>
      </GlassCard>

      {/* Glowing backdrop ambient light */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-rose-500/10 blur-3xl pointer-events-none -z-10" />
    </div>
  );
}
