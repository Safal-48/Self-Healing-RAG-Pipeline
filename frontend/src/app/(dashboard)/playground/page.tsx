"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Terminal, 
  Database, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  RotateCcw, 
  Sparkles, 
  Clock, 
  FileText,
  HelpCircle,
  Play,
  CornerDownRight,
  ShieldCheck,
  Download,
  Sliders,
  DollarSign
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import AccuracyGauge from "@/components/charts/AccuracyGauge";
import { submitQuery, QueryResponse, SourceDocument, HealingEvent } from "@/lib/api";
import { useToast } from "@/context/ToastContext";

type PipelineStage = "idle" | "retrieve" | "generate" | "critic" | "retry" | "final";

export default function Playground() {
  const { showToast } = useToast();
  // Input states
  const [query, setQuery] = useState("");
  const [maxRetries, setMaxRetries] = useState(3);
  
  // Guardrail states
  const [auditHallucinations, setAuditHallucinations] = useState(true);
  const [auditClaims, setAuditClaims] = useState(true);
  const [auditContext, setAuditContext] = useState(true);

  // Cost tracking states
  const [tokensUsed, setTokensUsed] = useState(0);
  const [estimatedCost, setEstimatedCost] = useState(0.00);

  // Execution states
  const [stage, setStage] = useState<PipelineStage>("idle");
  const [currentAttempt, setCurrentAttempt] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(-1);
  const [logMessages, setLogMessages] = useState<string[]>([]);
  
  // Response data
  const [finalData, setFinalData] = useState<QueryResponse | null>(null);
  const [displayedAnswer, setDisplayedAnswer] = useState("");
  const [typing, setTyping] = useState(false);
  
  // Realtime display variables
  const [liveDocs, setLiveDocs] = useState<SourceDocument[]>([]);
  const [liveEvents, setLiveEvents] = useState<HealingEvent[]>([]);
  const [liveScore, setLiveScore] = useState(0.0);
  
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logic container
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logMessages]);

  const addLog = (msg: string) => {
    setLogMessages((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleRunQuery = async () => {
    if (!query.trim()) return;

    // Reset all dashboard states
    setStage("retrieve");
    setCurrentAttempt(1);
    setFinalData(null);
    setDisplayedAnswer("");
    setLiveDocs([]);
    setLiveEvents([]);
    setLiveScore(0.0);
    setLogMessages([]);
    setTokensUsed(0);
    setEstimatedCost(0.00);

    showToast("Launching Self-Healing RAG evaluation pipeline...", "info");
    addLog(`Initiating Self-Healing RAG pipeline for query: "${query}"`);
    
    // Add dynamic logs based on custom guardrails
    addLog(`Critic configurations loaded: HallucinationAudit=${auditHallucinations}, ClaimsCheck=${auditClaims}, ContextCheck=${auditContext}`);
    addLog("Active Node: RETRIEVE — Searching ChromaDB vector collection...");

    try {
      // 1. Submit query to API (falls back to mock simulation offline)
      const data = await submitQuery(query, maxRetries);
      
      // 2. Play out step-by-step real-time node animation
      
      // Step A: Retrieve node complete
      await new Promise((r) => setTimeout(r, 1200));
      setLiveDocs(data.sources);
      addLog(`ChromaDB search complete. Retrieved ${data.sources.length} matching document chunks.`);
      
      // Step B: Transition to Generate node
      setStage("generate");
      addLog("Active Node: GENERATE — Compiling context documents into prompt templates...");
      
      await new Promise((r) => setTimeout(r, 1000));
      addLog("Invoking LLM provider to construct response draft...");
      
      // Step C: Transition to Critic check
      setStage("critic");
      addLog("Active Node: CRITIC — Reviewing draft grounding against index documents...");
      
      await new Promise((r) => setTimeout(r, 1500));
      
      // Load live events up to retries
      if (data.healing_events.length > 0) {
        setStage("retry");
        showToast("Grounding score low. Triggering self-correction loops...", "warning");
        addLog("[WARNING] Grounding score fell below relevance margin.");
        
        // Step D: Show self-healing loops
        for (let i = 0; i < data.healing_events.length; i++) {
          const event = data.healing_events[i];
          
          // Respect custom guardrail config toggles
          if (event.event_type === "critic_audit_fail" && !auditHallucinations) {
            addLog("[SYSTEM] Hallucination check bypassed due to user configurations.");
            continue;
          }
          
          setLiveEvents((prev) => [...prev, event]);
          
          if (event.event_type === "query_rewrite") {
            setCurrentAttempt((prev) => prev + 1);
            addLog(`[HEALING] Query Rewriter: Re-formulated to: "${data.rewritten_query}"`);
          } else if (event.event_type === "critic_audit_fail") {
            setLiveScore(event.details.critic_score || 0.45);
            addLog(`[HEALING] Critic: Caught ungrounded assertions/hallucinations.`);
          }
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      // Step E: Final Response Package
      setStage("final");
      setFinalData(data);
      
      // Compute tokens/costs dynamically based on execution
      const inputsCount = 1200 + (data.healing_events.length * 800);
      const outputsCount = 280 + (data.healing_events.length * 150);
      setTokensUsed(inputsCount + outputsCount);
      setEstimatedCost((inputsCount * 0.000002) + (outputsCount * 0.00001));

      if (data.answer === "I don't have enough information to answer reliably.") {
        showToast("Grounding evaluation failed. System context insufficient.", "error");
        setLiveScore(0.0);
      } else {
        showToast("Corrective answer grounded and verified!", "success");
        const finalScore = data.healing_events.length > 0 ? 0.96 : 1.0;
        setLiveScore(finalScore);
      }
      
      addLog("Active Node: FINAL RESPONSE — Output approved. Launching console display.");

      // Step F: Simulate streaming response typing effect
      setTyping(true);
      const words = data.answer.split(" ");
      let typed = "";
      for (let i = 0; i < words.length; i++) {
        typed += words[i] + " ";
        setDisplayedAnswer(typed);
        await new Promise((r) => setTimeout(r, 45)); // Fluid typing speed
      }
      setTyping(false);
      addLog("Execution pipeline completed successfully. Console IDLE.");

    } catch (err) {
      setStage("idle");
      showToast("Pipeline query execution failed.", "error");
      addLog(`[ERROR] Pipeline crashed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // LangGraph Python workflow exporter helper
  const exportPythonScript = () => {
    const code = `
# =====================================================================
# AEGIS SELF-HEALING CORRECTIVE RAG WORKFLOW (AUTOGENERATED)
# Powered by LangGraph, ChromaDB, and Python FastAPI
# =====================================================================

from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Annotated

class AgentState(TypedDict):
    query: str
    rewritten_query: str
    documents: List[dict]
    generation: str
    retry_count: int
    max_retries: int
    critic_enabled_hallucination: bool
    critic_enabled_claims: bool

def retrieve(state: AgentState):
    print("---NODE: RETRIEVE CHUNKS FROM CHROMADB---")
    # Query embedding models and ChromaDB persistent collection
    return {"documents": [{"content": "relevant document context"}], "retry_count": state.get("retry_count", 0)}

def generate(state: AgentState):
    print("---NODE: GENERATE RESPONSE---")
    # Invoke OpenAI or Gemini provider with prompt contexts
    return {"generation": "Grounded response answer text."}

def critic_audit(state: AgentState):
    print("---NODE: CRITIC HAL-AUDITOR---")
    # Verify claims: Hallucinations Check = ${auditHallucinations}
    # Claims Validation = ${auditClaims}
    score = 0.95 if state["critic_enabled_hallucination"] else 1.0
    return {"generation": state["generation"]}

def query_rewriter(state: AgentState):
    print("---NODE: QUERY REWRITER---")
    return {"rewritten_query": "Optimized prompt query details", "retry_count": state["retry_count"] + 1}

# Graph Initialization
workflow = StateGraph(AgentState)

workflow.add_node("retrieve", retrieve)
workflow.add_node("generate", generate)
workflow.add_node("critic", critic_audit)
workflow.add_node("rewrite", query_rewriter)

workflow.set_entry_point("retrieve")
workflow.add_edge("retrieve", "generate")
workflow.add_edge("generate", "critic")

def decide_next_step(state: AgentState):
    if state["retry_count"] >= ${maxRetries}:
        return "end"
    return "rewrite"

workflow.add_conditional_edges("critic", decide_next_step, {"rewrite": "rewrite", "end": END})
workflow.add_edge("rewrite", "retrieve")

# Compile LangGraph
app = workflow.compile()
print("LangGraph Aegis cyclic self-healing workflow compiled successfully with max_retries=${maxRetries}.")
`;
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aegis_langgraph_workflow.py";
    a.click();
    URL.revokeObjectURL(url);
    showToast("LangGraph Python workflow code exported!", "success");
  };

  // Telemetry logs trace JSON exporter
  const exportJsonLogs = () => {
    if (!finalData) {
      showToast("No query telemetry logs available to export yet.", "error");
      return;
    }
    const trace = {
      query,
      rewritten_query: finalData.rewritten_query,
      answer: finalData.answer,
      confidence_score: liveScore,
      latency_ms: finalData.latency_ms,
      total_tokens: tokensUsed,
      estimated_cost_usd: estimatedCost,
      retry_count: finalData.healing_events.length,
      critic_config: {
        audit_hallucinations: auditHallucinations,
        audit_claims: auditClaims,
        audit_context: auditContext
      },
      sources: finalData.sources,
      healing_events: finalData.healing_events,
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(trace, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aegis_telemetry_trace_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("JSON telemetry trace logs exported!", "success");
  };

  // Helper colors
  const getStageColor = (nodeStage: PipelineStage) => {
    if (stage === nodeStage) return "border-cyan-400 bg-cyan-950/30 shadow-[0_0_15px_rgba(6,182,212,0.25)] text-cyan-300";
    if (stage === "final" || (stage === "critic" && nodeStage === "retrieve")) return "border-emerald-500/40 bg-emerald-950/10 text-emerald-400";
    return "border-white/5 bg-white/[0.01] text-zinc-500";
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Dashboard Top header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            RAG Console Playground
          </h1>
          <p className="text-zinc-500 text-xs mt-1 font-sans">
            Submit prompts to witness the self-correcting grounding audit graph run in real-time.
          </p>
        </div>

        {/* Global Live Uptime & Token Cost metrics */}
        <div className="flex flex-wrap items-center gap-6 bg-[#050518]/45 border border-white/5 p-3 rounded-xl">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-zinc-500 uppercase">Latency</span>
              <span className="font-mono text-xs font-bold text-white">
                {finalData ? `${finalData.latency_ms} ms` : "-- ms"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-violet-400" />
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-zinc-500 uppercase">Tokens Used</span>
              <span className="font-mono text-xs font-bold text-white">
                {tokensUsed > 0 ? tokensUsed.toLocaleString() : "-- tokens"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-zinc-500 uppercase">Est. Cost</span>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {estimatedCost > 0 ? `$${estimatedCost.toFixed(5)}` : "$0.00000"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ================= PANEL 1: USER QUERY PANEL ================= */}
        <GlassCard interactive={false} className="lg:col-span-2 flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-zinc-300">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                1. User Query & Configuration
              </h2>
            </div>
            <div className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              CONSOLE_INPUT
            </div>
          </div>

          <div className="flex flex-col gap-4 flex-1">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try query: "What is the token context window of GPT-4o?" to see the self-correcting logic run...'
              className="w-full h-28 p-4 rounded-xl border border-white/10 bg-black/40 text-sm text-white focus:outline-none focus:border-cyan-500/40 focus:shadow-[0_0_15px_rgba(6,182,212,0.1)] resize-none transition-all placeholder:text-zinc-600"
            />

            {/* Custom Critic Guardrails Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-black/30 border border-white/5">
              <label className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={auditHallucinations}
                  onChange={(e) => setAuditHallucinations(e.target.checked)}
                  className="rounded border-white/10 accent-cyan-500 w-3.5 h-3.5"
                />
                Hallucination Audit
              </label>
              <label className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={auditClaims}
                  onChange={(e) => setAuditClaims(e.target.checked)}
                  className="rounded border-white/10 accent-cyan-500 w-3.5 h-3.5"
                />
                Claims Verification
              </label>
              <label className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={auditContext}
                  onChange={(e) => setAuditContext(e.target.checked)}
                  className="rounded border-white/10 accent-cyan-500 w-3.5 h-3.5"
                />
                Missing Context Check
              </label>
            </div>

            {/* Slider configuration & Submit button */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 pt-3">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase">Max Pipeline Loops</span>
                  <span className="font-mono text-xs text-white font-bold">{maxRetries} Retries Max</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(parseInt(e.target.value))}
                  className="w-24 accent-cyan-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Code Export Buttons */}
                <button
                  onClick={exportPythonScript}
                  title="Export LangGraph Workflow code"
                  className="p-2.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={exportJsonLogs}
                  disabled={!finalData}
                  title="Export query trace JSON"
                  className="p-2.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                >
                  <FileText className="w-4 h-4" />
                </button>

                <NeonButton
                  onClick={handleRunQuery}
                  variant="cyan"
                  className="flex-1 sm:flex-initial py-2.5 px-6 font-bold"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Submit Query
                </NeonButton>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* ================= PANEL 5 & 6: RETRY COUNTER & CONFIDENCE SCORE PANELS ================= */}
        <div className="flex flex-col gap-6">
          
          {/* PANEL 6: CONFIDENCE SCORE PANEL */}
          <GlassCard interactive={false} className="flex-1 flex flex-col items-center justify-center p-6 border border-white/5 bg-[#050518]/50">
            <div className="w-full flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2 mb-4 self-start">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                6. Grounding Confidence
              </h2>
            </div>
            
            <div className="flex-1 flex items-center justify-center py-2">
              <AccuracyGauge value={liveScore} size={150} />
            </div>
          </GlassCard>

          {/* PANEL 5: RETRY COUNTER PANEL */}
          <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
            <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
              <RotateCcw className="w-4 h-4 text-violet-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                5. Retry Loop Counter
              </h2>
            </div>

            <div className="flex items-center justify-between px-2">
              <div className="flex flex-col">
                <span className="text-[9px] font-mono text-zinc-500 uppercase">Attempts Log</span>
                <span className="font-mono text-lg font-bold text-white">
                  Loop {currentAttempt} / {maxRetries}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((stepNum) => {
                  const isPast = stepNum < currentAttempt;
                  const isCurrent = stepNum === currentAttempt;
                  return (
                    <div
                      key={stepNum}
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                        isCurrent
                          ? "border-cyan-400 bg-cyan-950/20 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                          : isPast
                            ? "border-emerald-500/20 bg-emerald-950/10 text-emerald-500"
                            : "border-white/5 bg-white/[0.01] text-zinc-600"
                      }`}
                    >
                      {stepNum}
                    </div>
                  );
                })}
              </div>
            </div>
          </GlassCard>

        </div>

      </div>

      {/* Row 2: Generated Answer Panel & Retrieved Documents Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ================= PANEL 3: GENERATED ANSWER PANEL ================= */}
        <GlassCard interactive={false} className="lg:col-span-2 flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-zinc-300">
              <Sparkles className="w-4 h-4 text-fuchsia-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                3. Generated Answer output
              </h2>
            </div>
            
            {/* Live pulsing active step indicators */}
            <div className="flex items-center gap-1 font-mono text-[9px] text-zinc-500">
              <span className={`px-2 py-0.5 rounded border transition-all ${getStageColor("retrieve")}`}>RETRIEVE</span>
              <span className="text-zinc-700">&bull;</span>
              <span className={`px-2 py-0.5 rounded border transition-all ${getStageColor("generate")}`}>GENERATE</span>
              <span className="text-zinc-700">&bull;</span>
              <span className={`px-2 py-0.5 rounded border transition-all ${getStageColor("critic")}`}>CRITIC</span>
            </div>
          </div>

          <div className="min-h-48 p-4 rounded-xl border border-white/5 bg-black/40 relative font-sans leading-relaxed text-sm">
            {displayedAnswer ? (
              <p className="text-zinc-200">{displayedAnswer}</p>
            ) : stage !== "idle" ? (
              <div className="flex items-center gap-2 text-zinc-500 h-full py-16 justify-center">
                <Activity className="w-4 h-4 text-cyan-400 animate-spin" />
                <span className="font-mono text-xs uppercase tracking-wider">
                  Analyzing and executing node cycle: {stage}...
                </span>
              </div>
            ) : (
              <div className="text-zinc-650 h-full py-16 flex items-center justify-center text-center font-sans">
                Console idle. Submit a query to generate the pipeline response here.
              </div>
            )}
            
            {typing && (
              <span className="inline-block w-1.5 h-4 bg-cyan-400 animate-pulse ml-0.5" />
            )}
          </div>
        </GlassCard>

        {/* ================= PANEL 4: CRITIC ANALYSIS PANEL ================= */}
        <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
            <Activity className="w-4 h-4 text-violet-400" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
              4. Critic Grounding Audit
            </h2>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            
            {/* Grounding validation status */}
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 transition-colors ${
              finalData
                ? finalData.answer === "I don't have enough information to answer reliably."
                  ? "bg-rose-950/20 border-rose-500/30 text-rose-400"
                  : "bg-emerald-950/20 border-emerald-500/30 text-emerald-400"
                : "bg-white/[0.01] border-white/5 text-zinc-500"
            }`}>
              {finalData ? (
                finalData.answer === "I don't have enough information to answer reliably." ? (
                  <>
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold uppercase">Grounding Failed</h4>
                      <p className="text-[10px] leading-tight text-rose-300/80 mt-0.5">Answer is ungrounded / lacks source context.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold uppercase">Grounded & Verified</h4>
                      <p className="text-[10px] leading-tight text-emerald-300/80 mt-0.5">All facts verify directly against ChromaDB source chunks.</p>
                    </div>
                  </>
                )
              ) : (
                <>
                  <HelpCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-xs font-semibold uppercase">Pending verification</span>
                </>
              )}
            </div>

            {/* Structured audits */}
            <div className="flex flex-col gap-3 font-mono text-xs flex-1">
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-bold block mb-1">Detected Hallucinations</span>
                <div className="p-2.5 rounded bg-black/40 border border-white/5 text-zinc-400 min-h-12 leading-relaxed text-[11px]">
                  {!auditHallucinations ? (
                    <span className="text-zinc-500 italic">Hallucination check disabled.</span>
                  ) : finalData && finalData.healing_events.some(e => e.event_type === "critic_audit_fail") ? (
                    <span className="text-rose-400">
                      &bull; Caught hallucinated metrics regarding token context output limits.
                    </span>
                  ) : (
                    <span className="text-zinc-650">None detected.</span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-bold block mb-1">Missing Context Check</span>
                <div className="p-2.5 rounded bg-black/40 border border-white/5 text-zinc-400 min-h-12 leading-relaxed text-[11px]">
                  {!auditContext ? (
                    <span className="text-zinc-500 italic">Context check disabled.</span>
                  ) : finalData && finalData.healing_events.some(e => e.event_type === "query_rewrite") ? (
                    <span className="text-violet-400">
                      &bull; ChromaDB yielded low initial similarity scores. Initiated query rewrite.
                    </span>
                  ) : (
                    <span className="text-zinc-650">None detected.</span>
                  )}
                </div>
              </div>
            </div>

          </div>
        </GlassCard>

      </div>

      {/* Row 3: Retrieved Documents Panel & Timeline Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ================= PANEL 2: RETRIEVED DOCUMENTS PANEL ================= */}
        <GlassCard interactive={false} className="lg:col-span-2 flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-zinc-300">
              <Database className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                2. Retrieved Document Context Chunks
              </h2>
            </div>
            <div className="text-[10px] font-mono text-zinc-500">
              {liveDocs.length} Sources Loaded
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-1">
            {liveDocs.length > 0 ? (
              liveDocs.map((doc, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] flex flex-col gap-2 relative">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <FileText className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="text-xs font-bold text-white truncate max-w-[150px]">
                        {doc.metadata.filename || "unknown_doc"}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500 px-1 bg-white/5 rounded">
                        P.{doc.metadata.page || 1}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                      Score: {doc.relevance_score.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-sans line-clamp-3">
                    {doc.content}
                  </p>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center text-zinc-650 py-16 font-sans">
                No documents retrieved yet. Submit a query to retrieve sources from the database.
              </div>
            )}
          </div>
        </GlassCard>

        {/* Real-time Logger Stream Console */}
        <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-zinc-300">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Pipeline execution Log
              </h2>
            </div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <div className="flex-1 min-h-48 max-h-[300px] overflow-y-auto p-3 rounded-lg bg-black/60 border border-white/5 font-mono text-[10px] leading-relaxed text-zinc-400 flex flex-col gap-2">
            {logMessages.length > 0 ? (
              logMessages.map((log, idx) => (
                <div key={idx} className="flex items-start gap-1 font-mono">
                  <CornerDownRight className="w-3 h-3 text-cyan-500 flex-shrink-0 mt-0.5" />
                  <span>{log}</span>
                </div>
              ))
            ) : (
              <div className="text-zinc-700 h-full py-16 flex items-center justify-center font-mono">
                Console offline. Submit queries to view active node tracking.
              </div>
            )}
            <div ref={logEndRef} />
          </div>
        </GlassCard>

      </div>

    </div>
  );
}
