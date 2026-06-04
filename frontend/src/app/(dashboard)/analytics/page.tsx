"use client";

import { useEffect, useState } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  RotateCcw, 
  ShieldCheck, 
  Zap,
  Activity,
  Award
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  LineChart,
  Line 
} from "recharts";

const queryHistoryData = [
  { name: "Mon", queries: 40, healing: 6 },
  { name: "Tue", queries: 55, healing: 9 },
  { name: "Wed", queries: 70, healing: 14 },
  { name: "Thu", queries: 60, healing: 8 },
  { name: "Fri", queries: 85, healing: 12 },
  { name: "Sat", queries: 30, healing: 4 },
  { name: "Sun", queries: 45, healing: 7 },
];

const healingRateData = [
  { name: "W1", rate: 72 },
  { name: "W2", rate: 84 },
  { name: "W3", rate: 91 },
  { name: "W4", rate: 98 },
];

export default function AnalyticsDashboard() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const kpis = [
    { name: "Total Queries Evaluated", value: "3,842", rate: "+8%", icon: Zap, color: "text-cyan-400" },
    { name: "Hallucinations Blocked", value: "214", rate: "+18%", icon: ShieldCheck, color: "text-emerald-400" },
    { name: "Queries Self-Healed", value: "684", rate: "+14%", icon: RotateCcw, color: "text-violet-400" },
    { name: "Grounding Accuracy", value: "98.2%", rate: "+1.2%", icon: Award, color: "text-fuchsia-400" },
  ];

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          System Analytics & Telemetry
        </h1>
        <p className="text-zinc-500 text-xs mt-1 font-sans">
          Deep telemetry metrics tracking accuracy, loops, and self-healing success parameters.
        </p>
      </div>

      {/* Analytics KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <GlassCard key={idx} neonBorder="violet" delay={idx * 0.05} className="p-5 border border-white/5 bg-[#050518]/50">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase">
                  {kpi.name}
                </span>
                <Icon className={`w-5 h-5 ${kpi.color} opacity-80`} />
              </div>
              <div className="text-3xl font-mono font-extrabold text-white mt-3 tracking-tighter">
                {kpi.value}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono mt-1">
                <TrendingUp className="w-3 h-3" />
                <span>{kpi.rate} vs last week</span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Query Volumes Bar Chart */}
        <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
              Query Load & Healing Loops (Weekly)
            </h2>
          </div>

          <div className="h-64 w-full mt-2 font-mono">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={queryHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(10, 10, 25, 0.95)", borderColor: "rgba(6, 182, 212, 0.3)", borderRadius: "8px" }}
                    labelStyle={{ color: "#fff", fontSize: 11 }}
                    itemStyle={{ fontSize: 11 }}
                  />
                  <Bar dataKey="queries" name="Total Queries" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="healing" name="Healing Events" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-xs">
                Rendering load charts...
              </div>
            )}
          </div>
        </GlassCard>

        {/* Grounding accuracy over time */}
        <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
            <Activity className="w-4 h-4 text-violet-400" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
              Grounding Accuracy Trajectory (%)
            </h2>
          </div>

          <div className="h-64 w-full mt-2 font-mono">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={healingRateData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} domain={[60, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(10, 10, 25, 0.95)", borderColor: "rgba(139, 92, 246, 0.3)", borderRadius: "8px" }}
                    labelStyle={{ color: "#fff", fontSize: 11 }}
                    itemStyle={{ color: "#8b5cf6", fontSize: 11 }}
                  />
                  <Line type="monotone" dataKey="rate" name="Accuracy" stroke="#8b5cf6" strokeWidth={2} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-xs">
                Rendering accuracy charts...
              </div>
            )}
          </div>
        </GlassCard>

      </div>

    </div>
  );
}
