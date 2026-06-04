"use client";

import { useState } from "react";
import { Copy, Check, BookOpen, Terminal, Code2, Link, Server, FileCode } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import { useToast } from "@/context/ToastContext";

export default function DocsPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"curl" | "python" | "node">("curl");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const endpoints = [
    {
      method: "POST",
      path: "/api/query",
      desc: "Submits a prompt to the self-healing RAG pipeline, triggers LangGraph routing loops, and returns final evaluated answer + audit traces.",
    },
    {
      method: "POST",
      path: "/api/documents/upload",
      desc: "Uploads and indexes a source document (PDF, TXT, MD), chunks content, calculates vector embeddings, and stores index in ChromaDB.",
    },
    {
      method: "GET",
      path: "/api/pipeline/status",
      desc: "Fetches live health metrics, connection latencies, and uptime telemetry of vector stores and LLM gateways.",
    },
  ];

  const codeSnippets = {
    curl: `curl -X POST "http://localhost:8000/api/query" \\
     -H "Content-Type: application/json" \\
     -H "Authorization: Bearer ae_live_839a2d8" \\
     -d '{
       "query": "What is the token context window of GPT-4o?",
       "relevance_threshold": 0.70,
       "max_retries": 3
     }'`,
    python: `import requests

url = "http://localhost:8000/api/query"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer ae_live_839a2d8"
}
payload = {
    "query": "What is the token context window of GPT-4o?",
    "relevance_threshold": 0.70,
    "max_retries": 3
}

response = requests.post(url, json=payload, headers=headers)
data = response.json()

print(f"Answer: {data['generation']}")
print(f"Confidence Score: {data['confidence']}")
print(f"Self-Correcting Loops: {data['retry_count']}")`,
    node: `const axios = require('axios');

const url = 'http://localhost:8000/api/query';
const headers = {
  'Content-Type': 'application/json',
  'Authorization': 'Bearer ae_live_839a2d8'
};
const data = {
  query: 'What is the token context window of GPT-4o?',
  relevance_threshold: 0.70,
  max_retries: 3
};

axios.post(url, data, { headers })
  .then(res => {
    console.log('Answer:', res.data.generation);
    console.log('Confidence Score:', res.data.confidence);
    console.log('Retry Loops:', res.data.retry_count);
  })
  .catch(err => console.error(err));`
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    showToast("Code copied to clipboard!", "success");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Developer Documentation
        </h1>
        <p className="text-zinc-500 text-xs mt-1 font-mono">
          Integrate the AEGIS Self-Healing API gateway into your applications.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Endpoint Directory */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Server className="w-4.5 h-4.5 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Core Endpoint Directory
              </h2>
            </div>

            <div className="flex flex-col gap-5">
              {endpoints.map((ep, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-colors flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                      ep.method === "POST" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      {ep.method}
                    </span>
                    <code className="text-xs font-mono font-bold text-white">{ep.path}</code>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">{ep.desc}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Response Payload Schema Explanation */}
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Code2 className="w-4.5 h-4.5 text-violet-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                JSON Response Schema
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-zinc-500 uppercase text-[10px] tracking-wider">
                    <th className="py-2.5">Field</th>
                    <th className="py-2.5">Type</th>
                    <th className="py-2.5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-zinc-300">
                  <tr>
                    <td className="py-3 font-bold text-cyan-400">query</td>
                    <td className="py-3 text-zinc-500">string</td>
                    <td className="py-3">The parsed user text query prompt.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-cyan-400">generation</td>
                    <td className="py-3 text-zinc-500">string</td>
                    <td className="py-3">The generated and audited response text.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-cyan-400">confidence</td>
                    <td className="py-3 text-zinc-500">float</td>
                    <td className="py-3">Self-grounding critic validation score (0.0 to 1.0).</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-cyan-400">retry_count</td>
                    <td className="py-3 text-zinc-500">integer</td>
                    <td className="py-3">Number of self-correction loop iterations triggered.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-cyan-400">healing_events</td>
                    <td className="py-3 text-zinc-500">array</td>
                    <td className="py-3">Historical trace of query rewrites and hallucination alerts.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Code Sandbox Tabs */}
        <div className="flex flex-col gap-6">
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <div className="flex items-center gap-2">
                <FileCode className="w-4.5 h-4.5 text-fuchsia-400" />
                <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                  Integration SDK
                </h2>
              </div>
              <button
                onClick={() => copyToClipboard(codeSnippets[activeTab], 99)}
                className="p-1 rounded border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                {copiedIndex === 99 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* SDK Tab Buttons */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-black/40 border border-white/5">
              {(["curl", "python", "node"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveTab(lang)}
                  className={`py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                    activeTab === lang
                      ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Fenced Code Snippet Container */}
            <div className="p-4 rounded-xl bg-black/60 border border-white/5 font-mono text-[11px] text-zinc-300 overflow-x-auto whitespace-pre leading-relaxed select-text min-h-[300px]">
              {codeSnippets[activeTab]}
            </div>
          </GlassCard>

          {/* Quick Start Card */}
          <GlassCard interactive={true} neonBorder="cyan" className="border border-white/5 bg-[#050518]/50 flex flex-col gap-3">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Quick Setup Guide
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              To index private folder directories or setup real-time telemetry metrics webhook servers, consult our local project guide.
            </p>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="mt-2">
              <NeonButton variant="outline" className="w-full text-xs font-semibold py-1.5">
                Download Postman Collection
              </NeonButton>
            </a>
          </GlassCard>
        </div>

      </div>

    </div>
  );
}
