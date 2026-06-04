"use client";

import { useState, useEffect, useRef } from "react";
import { Server, Activity, Terminal, ShieldAlert, Cpu, Heart, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";

interface ServiceNode {
  name: string;
  status: "online" | "degraded" | "offline";
  latency: number;
  uptime: string;
  color: string;
}

export default function StatusPage() {
  const [services, setServices] = useState<ServiceNode[]>([
    { name: "FastAPI Routing Gateway", status: "online", latency: 12, uptime: "99.98%", color: "text-cyan-400" },
    { name: "ChromaDB Vector Store", status: "online", latency: 8, uptime: "99.95%", color: "text-violet-400" },
    { name: "DuckDuckGo Scraper Node", status: "online", latency: 145, uptime: "98.82%", color: "text-emerald-400" },
    { name: "LLM API Provider Gateway", status: "online", latency: 320, uptime: "99.99%", color: "text-fuchsia-400" }
  ]);
  const [logs, setLogs] = useState<string[]>([
    "[16:30:10] AEGIS Core Telemetry Initialized.",
    "[16:30:11] ChromaDB Persistent Client connected to Vector Registry.",
    "[16:30:11] LLM Provider Factory connected to API gateways.",
    "[16:30:12] Gateway Listening at http://localhost:8000. Status: Healthy."
  ]);
  const [stats, setStats] = useState({ cpu: 18, memory: 42, activeStreams: 2 });
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll logs container to bottom when logs append
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Simulate server activity log streams, CPU/Memory telemetry updates
  useEffect(() => {
    const logInterval = setInterval(() => {
      const actions = [
        "Index request received for doc chunk #12. Generating embeddings...",
        "Query submitted: 'ChromaDB persistent collection cleanup'. Embedding query...",
        "Vector search returned 4 chunks. Score threshold check: 0.82. Valid.",
        "Generating response using GPT-4o-mini...",
        "Critic grounding check triggered: Checking claims against sources...",
        "Audit passed. Hallucination evaluation: Clean. Responding.",
        "Re-retrieve loop triggered. Query rewritten: 'ChromaDB persistent reset'."
      ];
      
      const time = new Date().toLocaleTimeString();
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      setLogs((prev) => [...prev, `[${time}] ${randomAction}`]);

      // Minor updates to stats
      setStats((prev) => ({
        cpu: Math.max(5, Math.min(95, prev.cpu + Math.floor(Math.random() * 11) - 5)),
        memory: Math.max(20, Math.min(80, prev.memory + Math.floor(Math.random() * 3) - 1)),
        activeStreams: Math.floor(Math.random() * 4) + 1
      }));
    }, 4500);

    return () => clearInterval(logInterval);
  }, []);

  const refreshNodes = () => {
    setServices((prev) =>
      prev.map((s) => ({
        ...s,
        latency: Math.max(2, s.latency + Math.floor(Math.random() * 21) - 10),
      }))
    );
    setLogs((p) => [...p, `[${new Date().toLocaleTimeString()}] Telemetry health nodes pinged manually.`]);
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            System Node Status
          </h1>
          <p className="text-zinc-500 text-xs mt-1 font-mono">
            Uptime health, socket telemetry streams, and service connection indicators.
          </p>
        </div>
        <NeonButton variant="cyan" onClick={refreshNodes} className="py-2 px-5 font-bold">
          Refresh Telemetry
          <RefreshCw className="w-4 h-4" />
        </NeonButton>
      </div>

      {/* KPI Stats widgets grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">CPU Core Load</span>
            <Cpu className="w-4.5 h-4.5 text-cyan-400" />
          </div>
          <div className="text-3xl font-mono font-extrabold text-white mt-3">{stats.cpu}%</div>
          <div className="w-full h-1 bg-black/40 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-cyan-400 rounded-full transition-all duration-500" style={{ width: `${stats.cpu}%` }} />
          </div>
        </GlassCard>

        <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">Memory Usage</span>
            <Activity className="w-4.5 h-4.5 text-violet-400" />
          </div>
          <div className="text-3xl font-mono font-extrabold text-white mt-3">{stats.memory}%</div>
          <div className="w-full h-1 bg-black/40 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-violet-400 rounded-full transition-all duration-500" style={{ width: `${stats.memory}%` }} />
          </div>
        </GlassCard>

        <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">Active Agent Threads</span>
            <Heart className="w-4.5 h-4.5 text-emerald-400" />
          </div>
          <div className="text-3xl font-mono font-extrabold text-white mt-3">{stats.activeStreams} Active</div>
          <span className="text-[9px] font-mono text-zinc-500 mt-2 block">All cyclic loops running stable.</span>
        </GlassCard>
      </div>

      {/* Services status layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Service Nodes list */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Server className="w-4.5 h-4.5 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Service Telemetry Nodes
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              {services.map((s, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-colors flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                    <div className="flex flex-col">
                      <span className="font-sans font-bold text-xs text-white">{s.name}</span>
                      <span className="text-[9px] font-mono text-zinc-500">Uptime UTR: {s.uptime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 font-mono text-xs">
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] text-zinc-500 uppercase">Ping</span>
                      <span className="text-zinc-300 font-bold">{s.latency} ms</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      Online
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Live Logging stream Terminal */}
        <div className="flex flex-col gap-6">
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-3 min-h-[300px] h-full">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <Terminal className="w-4.5 h-4.5 text-fuchsia-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Live Gateway Output Log
              </h2>
            </div>

            <div 
              ref={logContainerRef}
              className="flex-1 p-3 rounded-xl bg-black/60 border border-white/5 font-mono text-[10px] text-zinc-400 overflow-y-auto leading-relaxed select-text space-y-1.5 h-64"
            >
              {logs.map((log, i) => {
                const isHighlight = log.includes("triggered") || log.includes("rewritten") || log.includes("hallucination");
                return (
                  <div key={i} className={isHighlight ? "text-cyan-400 font-bold" : "text-zinc-400"}>
                    {log}
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
}
