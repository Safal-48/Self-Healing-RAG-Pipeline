"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, ChevronDown, ChevronUp, AlertCircle, CheckCircle, Database, HelpCircle, Shield, ArrowRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";

interface AuditLog {
  id: string;
  timestamp: string;
  query: string;
  answer: string;
  confidence: number;
  latency: number;
  cost: number;
  retries: number;
  hallucinations: string[];
  unsupportedClaims: string[];
  missingContext: boolean;
}

const auditLogsData: AuditLog[] = [
  {
    id: "LOG-9402",
    timestamp: "2026-06-04 16:15:22",
    query: "What is the token context window of GPT-4o?",
    answer: "GPT-4o features a token context window of 128,000 tokens, supporting up to 4,096 output tokens in a single completion call.",
    confidence: 96,
    latency: 1845,
    cost: 0.0034,
    retries: 2,
    hallucinations: [],
    unsupportedClaims: [],
    missingContext: false
  },
  {
    id: "LOG-9401",
    timestamp: "2026-06-04 15:52:10",
    query: "Clean up vector database persistent directories in ChromaDB",
    answer: "To clean up ChromaDB, invoke chroma_client.reset() or remove files under CHROMA_PERSIST_DIR inside local directories.",
    confidence: 92,
    latency: 615,
    cost: 0.0012,
    retries: 0,
    hallucinations: [],
    unsupportedClaims: [],
    missingContext: false
  },
  {
    id: "LOG-9400",
    timestamp: "2026-06-04 15:30:45",
    query: "How does LangGraph construct stateful cyclic graphs?",
    answer: "LangGraph builds loops using StateGraph, adding nodes, edges, and conditional edges that decide routing paths by inspecting the TypedDict state keys.",
    confidence: 94,
    latency: 1240,
    cost: 0.0028,
    retries: 1,
    hallucinations: ["ChromaDB handles graph checkpointing directly (Corrected: LangGraph uses MemorySaver)."],
    unsupportedClaims: ["ChromaDB state storage support"],
    missingContext: true
  },
  {
    id: "LOG-9399",
    timestamp: "2026-06-04 14:10:05",
    query: "Estimate tokens and response costs for GPT-4o calls",
    answer: "Costs are estimated using $2.50 per million input tokens and $10.00 per million output tokens directly mapped in code utilities.",
    confidence: 95,
    latency: 510,
    cost: 0.0009,
    retries: 0,
    hallucinations: [],
    unsupportedClaims: [],
    missingContext: false
  }
];

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>(auditLogsData);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [minLatency, setMinLatency] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.query.toLowerCase().includes(search.toLowerCase()) || 
                          log.id.toLowerCase().includes(search.toLowerCase());
    const matchesLatency = log.latency >= minLatency;
    return matchesSearch && matchesLatency;
  });

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          System Audit Trails
        </h1>
        <p className="text-zinc-500 text-xs mt-1 font-mono">
          Audit every retrieval step, validation scores, and Critic checks historically.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by query keyword or Log ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/5 bg-[#050518]/50 text-white placeholder-zinc-500 text-xs font-mono focus:outline-none focus:border-cyan-500/55 focus:shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all"
            />
          </div>

          {/* Toggle Filters Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/5 bg-[#050518]/50 text-zinc-400 hover:text-white text-xs font-mono transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Expandable Filters Panel */}
        {showFilters && (
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/40 p-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                <span>Minimum Latency:</span>
                <span className="text-cyan-400 font-bold">{minLatency} ms</span>
              </div>
              <input
                type="range"
                min="0"
                max="2000"
                step="100"
                value={minLatency}
                onChange={(e) => setMinLatency(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </GlassCard>
        )}
      </div>

      {/* Main Table */}
      <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-zinc-500 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">User Query</th>
                <th className="py-3 px-4 text-center">Loops</th>
                <th className="py-3 px-4 text-center">Confidence</th>
                <th className="py-3 px-4 text-center">Latency</th>
                <th className="py-3 px-4 text-center">Est. Cost</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {filteredLogs.map((log) => {
                const isExpanded = expandedId === log.id;
                const hasIssues = log.hallucinations.length > 0 || log.missingContext;

                return (
                  <>
                    {/* Log Row */}
                    <tr key={log.id} className="hover:bg-white/[0.01] transition-all">
                      <td className="py-3.5 px-4 font-bold text-zinc-500">{log.id}</td>
                      <td className="py-3.5 px-4 text-white max-w-xs truncate">{log.query}</td>
                      <td className="py-3.5 px-4 text-center">{log.retries}x</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`font-bold ${hasIssues ? "text-amber-400" : "text-emerald-400"}`}>
                          {log.confidence}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center text-zinc-400">{log.latency} ms</td>
                      <td className="py-3.5 px-4 text-center text-emerald-400">${log.cost.toFixed(4)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => toggleExpand(log.id)}
                          className="p-1 hover:bg-white/5 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>

                    {/* Expandable Diagnostic Panel */}
                    {isExpanded && (
                      <tr className="bg-black/40">
                        <td colSpan={7} className="p-4 border-t border-b border-white/5">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Generation details */}
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">
                                Generated Answer:
                              </span>
                              <p className="text-zinc-300 leading-relaxed font-sans text-xs bg-white/[0.01] p-3 rounded-lg border border-white/5">
                                {log.answer}
                              </p>
                            </div>

                            {/* Critic logs */}
                            <div className="flex flex-col gap-3">
                              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">
                                Critic Audit Diagnostics:
                              </span>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs">
                                  <Shield className="w-4 h-4 text-cyan-400" />
                                  <span className="text-zinc-400">Grounding Checks:</span>
                                  <span className={hasIssues ? "text-amber-400" : "text-emerald-400"}>
                                    {hasIssues ? "Corrective Loops Triggered" : "Direct Grounding Passed"}
                                  </span>
                                </div>

                                {log.hallucinations.length > 0 && (
                                  <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/15 flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                      <span className="font-bold text-[10px] text-rose-400 block uppercase">Hallucinations Found & Fixed</span>
                                      <ul className="list-disc pl-4 text-[10px] text-zinc-400 space-y-1 mt-1 font-sans">
                                        {log.hallucinations.map((h, i) => <li key={i}>{h}</li>)}
                                      </ul>
                                    </div>
                                  </div>
                                )}

                                {log.unsupportedClaims.length > 0 && (
                                  <div className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15 flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                      <span className="font-bold text-[10px] text-amber-400 block uppercase">Unsupported Claims Resolved</span>
                                      <ul className="list-disc pl-4 text-[10px] text-zinc-400 space-y-1 mt-1 font-sans">
                                        {log.unsupportedClaims.map((c, i) => <li key={i}>{c}</li>)}
                                      </ul>
                                    </div>
                                  </div>
                                )}

                                {!hasIssues && (
                                  <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15 flex items-center gap-2 text-emerald-400 text-[10px] uppercase font-bold">
                                    <CheckCircle className="w-4 h-4" />
                                    Hallucinations audit clean. Answer fully grounded.
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

    </div>
  );
}
