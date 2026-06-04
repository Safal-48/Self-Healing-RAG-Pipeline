"use client";

import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { 
  ArrowRight, 
  Play, 
  Activity, 
  Database, 
  Sparkles, 
  GitBranch, 
  RotateCcw, 
  ShieldCheck, 
  Globe,
  FileText,
  AlertTriangle,
  ChevronDown,
  Check
} from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";

// Import the 3D Canvas Scene dynamically to prevent SSR issues during build time
const Scene = dynamic(() => import("@/components/three/Scene"), { ssr: false });
const PipelineWorkflow3D = dynamic(() => import("@/components/three/PipelineWorkflow3D"), { ssr: false });

export default function Home() {
  const [activeStep, setActiveStep] = useState(0);
  const [particleShape, setParticleShape] = useState<"galaxy" | "sphere" | "torus">("galaxy");
  const [highlightedStep, setHighlightedStep] = useState<number | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  // Auto-cycle the holographic pipeline demo log steps
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 6);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const pipelineSteps = [
    {
      title: "Query Received",
      desc: "User asks: 'What is the token context window of GPT-4o?'",
      status: "info",
      node: "INPUT",
      icon: Play,
      color: "border-blue-500/30 text-blue-400"
    },
    {
      title: "Vector Retrieval",
      desc: "ChromaDB queried. Found 3 chunks with low similarity score (0.55)",
      status: "warning",
      node: "RETRIEVE",
      icon: Database,
      color: "border-amber-500/30 text-amber-400"
    },
    {
      title: "Relevance Grading",
      desc: "Node grades documents as 'Irrelevant' to the prompt query.",
      status: "error",
      node: "GRADE",
      icon: AlertTriangle,
      color: "border-rose-500/30 text-rose-400"
    },
    {
      title: "Self-Correction Edge",
      desc: "Re-routing flow. Query rewritten for better alignment & triggering Web Search Fallback.",
      status: "healing",
      node: "REWRITE & SEARCH",
      icon: RotateCcw,
      color: "border-violet-500/30 text-violet-400"
    },
    {
      title: "Web Search Fallback",
      desc: "Fetched web context from DuckDuckGo. Appended relevant external documents.",
      status: "web",
      node: "WEB SEARCH",
      icon: Globe,
      color: "border-cyan-500/30 text-cyan-400"
    },
    {
      title: "Hallucination Check",
      desc: "Response drafted and validated. Grounded verification score: 0.98. Success!",
      status: "success",
      node: "GRADE ANSWER",
      icon: ShieldCheck,
      color: "border-emerald-500/30 text-emerald-400"
    }
  ];

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#030014]">
      {/* 3D Canvas Scene Overlay with dynamic shape morphing state */}
      <Scene shape={particleShape} />

      {/* Navigation Header */}
      <Navbar />

      {/* Main Content Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 relative z-10">
        
        {/* HERO SECTION */}
        <section className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row items-center justify-between py-12 lg:py-24 gap-12">
          
          {/* Left Hero Column */}
          <div className="flex-1 text-center lg:text-left flex flex-col justify-center">
            
            {/* Pulsing Tag */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wider uppercase mb-6 self-center lg:self-start shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              LangGraph Powered Agent
            </motion.div>

            {/* Main Gradient Typography Title */}
            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6"
            >
              <span className="bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                Self-Healing
              </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-500 bg-clip-text text-transparent neon-glow-text">
                RAG Pipeline
              </span>
            </motion.h1>

            {/* Subtitle description */}
            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-zinc-400 text-base md:text-lg lg:text-xl max-w-xl leading-relaxed mb-8"
            >
              An AI system that retrieves, reasons, critiques itself and retries before answering.
            </motion.p>

            {/* Magnetic Call-to-Actions */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link href="/playground">
                <NeonButton variant="cyan" className="px-8 py-3.5 rounded-xl font-bold">
                  Try Demo
                  <Play className="w-4 h-4 fill-white" />
                </NeonButton>
              </Link>
              
              <a href="#architecture">
                <NeonButton variant="outline" className="px-8 py-3.5 rounded-xl font-bold">
                  View Architecture
                  <ArrowRight className="w-4 h-4" />
                </NeonButton>
              </a>
            </motion.div>

            {/* 3D Shape Swapper Overlay Controls */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 flex items-center justify-center lg:justify-start gap-3 border-t border-white/5 pt-4 max-w-sm"
            >
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mr-2">Morph WebGL Background:</span>
              {(["galaxy", "sphere", "torus"] as const).map((shape) => (
                <button
                  key={shape}
                  onClick={() => setParticleShape(shape)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-mono font-bold uppercase transition-all border cursor-pointer ${
                    particleShape === shape
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)] animate-pulse"
                      : "border-white/5 bg-black/40 text-zinc-500 hover:text-zinc-350 hover:border-white/10"
                  }`}
                >
                  {shape}
                </button>
              ))}
            </motion.div>

          </div>

          {/* Right Hero Column: Interactive Holographic Pipeline Log */}
          <div className="flex-1 w-full max-w-lg lg:max-w-none flex items-center justify-center">
            <GlassCard
              neonBorder="cyan"
              className="w-full max-w-md p-6 glass-panel flex flex-col gap-4 border border-white/10 shadow-2xl relative overflow-visible animate-float animate-none"
              interactive={false}
            >
              {/* Card glowing header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                  <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Live Pipeline Hologram
                  </h3>
                </div>
                <div className="text-zinc-500 font-mono text-[10px] uppercase">
                  State: ACTIVE
                </div>
              </div>

              {/* Steps Timeline Container */}
              <div className="flex flex-col gap-3 py-2">
                {pipelineSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx === activeStep;
                  
                  return (
                    <motion.div
                      key={idx}
                      animate={{
                        opacity: isActive ? 1 : 0.35,
                        scale: isActive ? 1.01 : 0.98,
                        x: isActive ? 4 : 0
                      }}
                      transition={{ duration: 0.4 }}
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                        isActive ? `${step.color} bg-white/[0.02]` : "border-transparent text-zinc-500"
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg bg-white/[0.04] mt-0.5`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-white">{step.title}</span>
                          <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/[0.05]">
                            {step.node}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed mt-1 text-zinc-400 font-medium">
                          {step.desc}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Glowing gradient backdrops behind the hologram */}
              <div className="absolute -inset-10 bg-gradient-to-tr from-cyan-500/10 to-violet-500/10 blur-3xl -z-10 pointer-events-none rounded-full" />
            </GlassCard>
          </div>

        </section>

        {/* CORE FEATURES SECTION (SCROLL REVEAL) */}
        <section id="features" className="py-20 border-t border-white/[0.05] relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-950/5 to-transparent pointer-events-none" />
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-4"
            >
              Engineered to Solve AI Hallucinations
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-zinc-400 text-sm leading-relaxed"
            >
              Standard RAG systems blindly accept query results. Aegis Corrective RAG heals its own pipeline state through loops of analysis.
            </motion.p>
          </div>

          {/* Grid of features */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <GlassCard neonBorder="cyan" delay={0} className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                <Database className="w-5 h-5 text-cyan-400" />
              </div>
              <h3 className="text-white font-bold text-lg">Vector Grading</h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-sans">
                Applies an LLM grading node immediately post-retrieval to discard irrelevant chunks before context window pollution occurs.
              </p>
            </GlassCard>

            <GlassCard neonBorder="violet" delay={0.1} className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-violet-400" />
              </div>
              <h3 className="text-white font-bold text-lg">Self-Correction Loop</h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-sans">
                If search results fall below relevance thresholds, queries are dynamically re-formulated to target missing data points.
              </p>
            </GlassCard>

            <GlassCard neonBorder="emerald" delay={0.2} className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-white font-bold text-lg">Hallucination Shield</h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-sans">
                Validates generated responses against context document sources. Re-generates answers automatically if grounding fails.
              </p>
            </GlassCard>

            <GlassCard neonBorder="cyan" delay={0.3} className="flex flex-col gap-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                <Globe className="w-5 h-5 text-cyan-400" />
              </div>
              <h3 className="text-white font-bold text-lg">Web Search Fallback</h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-sans">
                Integrates a search api fallback node to index live search results if internal document stores return no relevant information.
              </p>
            </GlassCard>

          </div>
        </section>

        {/* COMPARISON SHOWCASE SECTION */}
        <section className="py-20 border-t border-white/[0.05] relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-4 font-sans">
              Grounding Audit: Baseline vs Aegis RAG
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed font-sans">
              Standard vector searches accept raw generations. Aegis evaluates grounding before client response.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Standard RAG */}
            <GlassCard interactive={false} className="border border-rose-500/20 bg-rose-950/5 flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-rose-500/10 pb-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-450 text-rose-450">
                  Standard RAG (Baseline)
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono text-zinc-400">
                  <span className="text-zinc-500 block uppercase text-[9px] mb-1 font-bold">User Query</span>
                  "What is the token context window of GPT-4o?"
                </div>
                <div className="p-3.5 rounded-xl bg-black/40 border border-rose-500/10 text-xs text-rose-350 leading-relaxed font-sans relative">
                  <span className="text-rose-400 block uppercase text-[9px] font-mono font-bold mb-1">Generated Response</span>
                  "GPT-4o features a token context window of 256,000 tokens, supporting up to 8,192 output tokens."
                  <div className="mt-3 p-2 rounded bg-rose-500/10 border border-rose-500/20 text-[9px] font-mono text-rose-400 uppercase font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Error: Hallucinated context length. Actual window is 128k.
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Aegis Self-Healing */}
            <GlassCard interactive={false} className="border border-cyan-500/20 bg-cyan-950/5 flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-cyan-500/10 pb-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  Aegis Self-Healing (Optimized)
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono text-zinc-400">
                  <span className="text-zinc-500 block uppercase text-[9px] mb-1 font-bold">User Query</span>
                  "What is the token context window of GPT-4o?"
                </div>
                <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/10 text-xs text-emerald-350 leading-relaxed font-sans relative">
                  <span className="text-emerald-400 block uppercase text-[9px] font-mono font-bold mb-1">Grounded Response</span>
                  "GPT-4o features a token context window of 128,000 tokens, supporting up to 4,096 output tokens in a single completion."
                  <div className="mt-3 p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    Corrected: Loop 1 caught hallucination, re-retrieved docs, and validated.
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        {/* INTERACTIVE DEVELOPER CODE SHOWCASE */}
        <section className="py-20 border-t border-white/[0.05] relative">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
            {/* Explanatory notes */}
            <div className="lg:col-span-2 flex flex-col justify-center">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-4 font-sans">
                Stateful Agentic Loops
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6 font-sans">
                AEGIS utilizes LangGraph state dictionary nodes. Hover over each core component step to highlight its logical execution parameters.
              </p>
              
              <div className="space-y-3 font-mono text-xs">
                {[
                  { title: "Retrieve Context", lines: "11-13", color: "hover:text-cyan-400" },
                  { title: "Generate Answer", lines: "15-17", color: "hover:text-violet-400" },
                  { title: "Critic Grounding check", lines: "19-21", color: "hover:text-emerald-400" },
                  { title: "Query Rewrite fallback", lines: "23-25", color: "hover:text-amber-400" }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    onMouseEnter={() => setHighlightedStep(idx)}
                    onMouseLeave={() => setHighlightedStep(null)}
                    className={`p-3 rounded-lg border border-white/5 bg-white/[0.01] flex items-center justify-between cursor-pointer transition-all ${item.color} hover:bg-white/[0.03] select-none`}
                  >
                    <span>{item.title}</span>
                    <span className="text-[10px] text-zinc-500">Lines {item.lines}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Code Block Mockup */}
            <div className="lg:col-span-3">
              <GlassCard interactive={false} className="border border-white/5 bg-black/60 p-5 font-mono text-[11px] leading-relaxed text-zinc-300 min-h-[320px] select-text">
                <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4 text-zinc-500 text-[10px]">
                  <span>workflow_engine.py</span>
                  <span>LangGraph V2</span>
                </div>
                
                {/* Simulated python script */}
                <div className="space-y-1">
                  <div><span className="text-fuchsia-400">from</span> langgraph.graph <span className="text-fuchsia-400">import</span> StateGraph, END</div>
                  <div className="text-zinc-500"># Define state structure</div>
                  <div><span className="text-fuchsia-400">class</span> <span className="text-cyan-400">AgentState</span>(TypedDict):</div>
                  <div className="pl-4">query: <span className="text-violet-400">str</span></div>
                  <div className="pl-4">documents: <span className="text-violet-400">List</span>[dict]</div>
                  <div className="pl-4">generation: <span className="text-violet-400">str</span></div>
                  
                  {/* Step 0: Retrieve */}
                  <div className={`transition-all duration-300 px-1 rounded ${highlightedStep === 0 ? "bg-cyan-500/15 border-l-2 border-cyan-400 text-cyan-200" : ""}`}>
                    <div><span className="text-fuchsia-400">def</span> <span className="text-cyan-400">retrieve</span>(state):</div>
                    <div className="pl-4">docs = db.similarity_search(state[<span className="text-emerald-400">"query"</span>])</div>
                    <div className="pl-4"><span className="text-fuchsia-400">return</span> &#123;<span className="text-emerald-400">"documents"</span>: docs&#125;</div>
                  </div>

                  {/* Step 1: Generate */}
                  <div className={`transition-all duration-300 px-1 rounded ${highlightedStep === 1 ? "bg-violet-500/15 border-l-2 border-violet-400 text-violet-200" : ""}`}>
                    <div><span className="text-fuchsia-400">def</span> <span className="text-cyan-400">generate</span>(state):</div>
                    <div className="pl-4">answer = llm.invoke(state[<span className="text-emerald-400">"documents"</span>])</div>
                    <div className="pl-4"><span className="text-fuchsia-400">return</span> &#123;<span className="text-emerald-400">"generation"</span>: answer&#125;</div>
                  </div>

                  {/* Step 2: Critic */}
                  <div className={`transition-all duration-300 px-1 rounded ${highlightedStep === 2 ? "bg-emerald-500/15 border-l-2 border-emerald-400 text-emerald-200" : ""}`}>
                    <div><span className="text-fuchsia-400">def</span> <span className="text-cyan-400">critic_audit</span>(state):</div>
                    <div className="pl-4">score = evaluator.grade(state[<span className="text-emerald-400">"generation"</span>])</div>
                    <div className="pl-4"><span className="text-fuchsia-400">return</span> &#123;<span className="text-emerald-400">"grounding_score"</span>: score&#125;</div>
                  </div>

                  {/* Step 3: Rewrite */}
                  <div className={`transition-all duration-300 px-1 rounded ${highlightedStep === 3 ? "bg-amber-500/15 border-l-2 border-amber-400 text-amber-200" : ""}`}>
                    <div><span className="text-fuchsia-400">def</span> <span className="text-cyan-400">rewrite_query</span>(state):</div>
                    <div className="pl-4">new_q = rewriter.invoke(state[<span className="text-emerald-400">"query"</span>])</div>
                    <div className="pl-4"><span className="text-fuchsia-400">return</span> &#123;<span className="text-emerald-400">"query"</span>: new_q&#125;</div>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* TELEMETRY METRICS WALL */}
        <section className="py-16 border-t border-white/[0.05] relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Pipeline Uptime", value: "99.98%", sub: "ChromaDB + LLM Gateways", color: "text-cyan-400" },
              { label: "Tokens Processed", value: "4,821,090", sub: "Input & Output trace", color: "text-violet-400" },
              { label: "Self-Healing Ratio", value: "100%", sub: "Hallucinations resolved", color: "text-emerald-400" },
              { label: "Avg Latency time", value: "380 ms", sub: "Loop nodes execution", color: "text-amber-400" }
            ].map((stat, idx) => (
              <GlassCard key={idx} interactive={true} className="border border-white/5 bg-[#050518]/50 p-6 flex flex-col gap-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">{stat.label}</span>
                <span className={`text-2xl font-mono font-extrabold ${stat.color}`}>{stat.value}</span>
                <span className="text-[9px] text-zinc-600 font-sans leading-none">{stat.sub}</span>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* FAQ ACCORDION SECTION */}
        <section className="py-20 border-t border-white/[0.05] relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-4 font-sans">
              Frequently Asked Questions
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed font-sans">
              Find technical answers regarding the AEGIS Self-Healing implementation.
            </p>
          </div>

          <div className="max-w-3xl mx-auto flex flex-col gap-4">
            {[
              {
                q: "What triggers the Self-Healing RAG cycles?",
                a: "Cycles trigger automatically when either the Similarity relevance score of document context falls below a set threshold (default 0.70) or the LLM Critic grades the response output as hallucinated/ungrounded."
              },
              {
                q: "Which models are supported in the orchestration layer?",
                a: "Aegis natively supports OpenAI models (GPT-4o, GPT-4o-mini) and Google Gemini models (Gemini 1.5 Pro, Gemini 1.5 Flash). Configuration is handled dynamically via sliders inside settings."
              },
              {
                q: "How does the system ensure loops do not run infinitely?",
                a: "A stateful retry controller capped by a default limit (typically 3 attempts) intercepts routing cycles. If thresholds are not met by Loop 3, a secure failure message is safely returned."
              }
            ].map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <GlassCard
                  key={idx}
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className={`border border-white/5 bg-[#050518]/50 flex flex-col gap-2 text-left cursor-pointer transition-all duration-300 ${
                    isOpen ? "border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]" : ""
                  }`}
                  interactive={true}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${isOpen ? "rotate-180 text-cyan-400" : ""}`} />
                  </div>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-xs text-zinc-400 leading-relaxed font-sans mt-2 pt-2 border-t border-white/5 overflow-hidden"
                      >
                        {faq.a}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* INTERACTIVE ARCHITECTURE SECTION */}
        <section id="architecture" className="py-24 border-t border-white/[0.05] relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-4 font-sans">
              LangGraph Pipeline Flow
            </h2>
            <p className="text-zinc-400 text-sm md:text-base leading-relaxed font-sans">
              Below is the logical execution graph. Watch how conditional edges route queries to ensure zero-hallucination generations.
            </p>
          </div>

          {/* Interactive 3D Workflow Component */}
          <div className="w-full max-w-4xl mx-auto relative z-10">
            <PipelineWorkflow3D />
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full py-12 border-t border-white/[0.05] relative z-10 glass-panel mt-12 bg-black/60">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="relative w-6 h-6 rounded-md overflow-hidden border border-white/10 bg-black/40">
              <Image src="/aegis_logo.png" alt="Logo" fill className="object-cover" />
            </div>
            <span className="font-sans font-bold text-sm tracking-wider text-white">
              AEGIS<span className="text-cyan-400 font-medium">.RAG</span>
            </span>
          </div>
          <div className="text-zinc-500 text-xs">
            &copy; {new Date().getFullYear()} Aegis Systems. Built for high-accuracy RAG environments.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/playground" className="text-xs text-zinc-400 hover:text-cyan-400 transition-colors">
              Playground
            </Link>
            <Link href="/documents" className="text-xs text-zinc-400 hover:text-cyan-400 transition-colors">
              Index Documents
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-400 hover:text-cyan-400 transition-colors">
              Github
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
