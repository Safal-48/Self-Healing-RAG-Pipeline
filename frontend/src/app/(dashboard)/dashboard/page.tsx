"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Database, 
  Activity, 
  Terminal, 
  Sparkles, 
  Layers, 
  CheckCircle2,
  TrendingUp,
  RotateCcw
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

// Simulated historical latency data points
const initialChartData = [
  { time: "10:00", latency: 845, healing: 1 },
  { time: "10:30", latency: 620, healing: 0 },
  { time: "11:00", latency: 1240, healing: 1 },
  { time: "11:30", latency: 510, healing: 0 },
  { time: "12:00", latency: 1845, healing: 2 },
  { time: "12:30", latency: 740, healing: 0 },
  { time: "13:00", latency: 615, healing: 0 },
  { time: "13:30", latency: 1390, healing: 1 },
  { time: "14:00", latency: 690, healing: 0 },
];

export default function OverviewDashboard() {
  const [mounted, setMounted] = useState(false);

  // Set mounted on client to prevent hydration mismatched elements
  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = [
    { name: "Queries Evaluated", value: 342, icon: Terminal, color: "text-cyan-400" },
    { name: "Indexed Documents", value: 18, icon: Database, color: "text-violet-400" },
    { name: "Healing Events Logged", value: 48, icon: RotateCcw, color: "text-fuchsia-400" },
    { name: "Avg Latency", value: "980 ms", icon: Activity, color: "text-emerald-400" },
  ];

  return (
    <div className="flex flex-col gap-6">
      
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            AEGIS Command Center
          </h1>
          <p className="text-zinc-500 text-xs mt-1 font-sans">
            Real-time telemetry and state monitoring of the Self-Healing RAG pipeline.
          </p>
        </div>
        <Link href="/playground">
          <NeonButton variant="cyan" className="py-2 px-5 font-bold">
            Launch Console
            <Terminal className="w-4 h-4" />
          </NeonButton>
        </Link>
      </div>

      {/* KPI Stats widgets grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={idx} neonBorder="cyan" delay={idx * 0.05} className="p-5 border border-white/5 bg-[#050518]/50">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase">
                  {stat.name}
                </span>
                <Icon className={`w-5 h-5 ${stat.color} opacity-80`} />
              </div>
              <div className="text-3xl font-mono font-extrabold text-white mt-3 tracking-tighter">
                {stat.value}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono mt-1">
                <TrendingUp className="w-3 h-3" />
                <span>+12% this week</span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Analytics Chart & Core state log columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recharts Area graph Panel */}
        <GlassCard interactive={false} className="lg:col-span-2 flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
              Response Latency Analytics (24h)
            </h2>
          </div>

          <div className="h-64 w-full mt-2 font-mono">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={initialChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} unit="ms" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(10, 10, 25, 0.95)", borderColor: "rgba(6, 182, 212, 0.3)", borderRadius: "8px" }}
                    labelStyle={{ color: "#fff", fontSize: 11 }}
                    itemStyle={{ color: "#06b6d4", fontSize: 11 }}
                  />
                  <Area type="monotone" dataKey="latency" name="Latency" stroke="#06b6d4" fillOpacity={1} fill="url(#colorLatency)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-xs">
                Rendering latency charts...
              </div>
            )}
          </div>
        </GlassCard>

        {/* Sidebar Info log explaining corrective loops */}
        <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
              Self-Corrective Architecture
            </h2>
          </div>

          <div className="flex-1 flex flex-col gap-4 justify-between">
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Unlike typical vector search architectures, AEGIS verifies context and outputs recursively. If documents grade below relevance margins, or generations fail hallucination checks, the LangGraph execution graph triggers loops of re-retrieval.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Automatic Web Fallback</span>
                  <span className="text-[11px] text-zinc-500 leading-snug">DuckDuckGo results query automatically when vectors yield no matches.</span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Audit Threshold Controls</span>
                  <span className="text-[11px] text-zinc-500 leading-snug">Grounding validation scores can be adjusted in console configurations.</span>
                </div>
              </div>
            </div>

            <Link href="/playground" className="mt-2">
              <NeonButton variant="outline" className="w-full text-xs font-semibold py-2">
                Open Console
              </NeonButton>
            </Link>
          </div>
        </GlassCard>

      </div>

    </div>
  );
}
