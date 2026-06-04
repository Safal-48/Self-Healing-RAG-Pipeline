"use client";

import { useState, useEffect } from "react";
import { 
  Settings as SettingsIcon, 
  Key, 
  Cpu, 
  Sliders, 
  Save, 
  Database,
  CheckCircle2,
  Paintbrush
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import { useToast } from "@/context/ToastContext";

export default function SettingsPage() {
  const { showToast } = useToast();
  const [provider, setProvider] = useState("openai");
  const [threshold, setThreshold] = useState(0.70);
  const [temperature, setTemperature] = useState(0.2);
  const [openaiKey, setOpenaiKey] = useState("••••••••••••••••••••••••••••••••");
  const [geminiKey, setGeminiKey] = useState("••••••••••••••••••••••••••••••••");
  const [dbPath, setDbPath] = useState("./chroma_data");

  // Expanded configurations
  const [chunkSize, setChunkSize] = useState(500);
  const [chunkOverlap, setChunkOverlap] = useState(50);
  const [similarityThreshold, setSimilarityThreshold] = useState(0.70);
  const [activeTheme, setActiveTheme] = useState("cyan");

  const themesList = [
    { name: "cyan", label: "Neo Cyan", primary: "#06b6d4", secondary: "#3b82f6" },
    { name: "violet", label: "Quantum Violet", primary: "#8b5cf6", secondary: "#d946ef" },
    { name: "emerald", label: "Cyber Emerald", primary: "#10b981", secondary: "#06b6d4" },
    { name: "amber", label: "Solar Amber", primary: "#f59e0b", secondary: "#f97316" },
    { name: "rose", label: "Nova Rose", primary: "#f43f5e", secondary: "#ec4899" }
  ];

  // Load theme from CSS variable on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const rootStyle = getComputedStyle(document.documentElement);
    const primaryColor = rootStyle.getPropertyValue("--color-neon-cyan").trim();
    
    const matchedTheme = themesList.find(t => t.primary.toLowerCase() === primaryColor.toLowerCase());
    if (matchedTheme) {
      setActiveTheme(matchedTheme.name);
    }
  }, []);

  const handleThemeChange = (themeName: string) => {
    setActiveTheme(themeName);
    const selected = themesList.find(t => t.name === themeName);
    if (!selected) return;

    // Apply color modifications dynamically to document element
    document.documentElement.style.setProperty("--color-neon-cyan", selected.primary);
    document.documentElement.style.setProperty("--color-neon-violet", selected.secondary);
    showToast(`Accent theme updated to ${selected.label}!`, "success");
  };

  const handleSave = () => {
    showToast("System configurations saved and updated successfully!", "success");
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            System Settings
          </h1>
          <p className="text-zinc-500 text-xs mt-1 font-sans">
            Adjust execution parameters, weights, keys, and model defaults.
          </p>
        </div>
        <NeonButton onClick={handleSave} variant="cyan" className="py-2.5 px-6 font-bold">
          <Save className="w-4 h-4" /> Save changes
        </NeonButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: LLM & Keys Config */}
        <div className="flex flex-col gap-6">
          <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
            <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                LLM Orchestrator Defaults
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">Primary Provider</label>
                <select 
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full p-3 rounded-lg border border-white/10 bg-black/40 text-xs text-white focus:outline-none focus:border-cyan-500/40 cursor-pointer font-sans"
                >
                  <option value="openai">OpenAI (GPT-4o-mini default)</option>
                  <option value="gemini">Google Gemini (Gemini-1.5-Flash default)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">OpenAI API Credentials</label>
                <div className="relative">
                  <input 
                    type="password"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    className="w-full p-3 pr-10 rounded-lg border border-white/10 bg-black/40 text-xs text-white font-mono focus:outline-none focus:border-cyan-500/40"
                  />
                  <Key className="w-4 h-4 text-zinc-600 absolute right-3.5 top-3.5" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">Google Gemini API Credentials</label>
                <div className="relative">
                  <input 
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className="w-full p-3 pr-10 rounded-lg border border-white/10 bg-black/40 text-xs text-white font-mono focus:outline-none focus:border-cyan-500/40"
                  />
                  <Key className="w-4 h-4 text-zinc-600 absolute right-3.5 top-3.5" />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Color System Customizer */}
          <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
            <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
              <Paintbrush className="w-4 h-4 text-fuchsia-450 text-fuchsia-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Accent Theme Swapper
              </h2>
            </div>
            <p className="text-xs text-zinc-400 leading-normal font-sans">
              Choose a neon accent color palette. This dynamically rebinds 3D lighting, system borders, active icons, and particle fields.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-1">
              {themesList.map((t) => (
                <button
                  key={t.name}
                  onClick={() => handleThemeChange(t.name)}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    activeTheme === t.name
                      ? "border-cyan-500/45 bg-cyan-500/10 text-white shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                      : "border-white/5 bg-black/40 text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <span
                    className="w-4.5 h-4.5 rounded-full border border-white/10"
                    style={{ backgroundColor: t.primary }}
                  />
                  <span className="text-[9px] font-mono font-bold uppercase">{t.name}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Hyperparameters & RAG Sandbox Config */}
        <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
            <Sliders className="w-4 h-4 text-violet-400" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
              Pipeline Hyperparameters
            </h2>
          </div>

          <div className="flex flex-col gap-5 py-2">
            {/* Grounding Confidence Threshold */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">Grounding Critic Threshold</label>
                <span className="font-mono text-xs text-cyan-400 font-bold">{(threshold * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range"
                min="0.4"
                max="0.95"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <span className="text-[9px] text-zinc-650 leading-normal font-sans">Lower thresholds allow faster, looser answers; higher values force extensive query rewrite iterations.</span>
            </div>

            {/* Model temperature */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">Generation Temperature</label>
                <span className="font-mono text-xs text-cyan-400 font-bold">{temperature}</span>
              </div>
              <input 
                type="range"
                min="0.0"
                max="1.0"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <span className="text-[9px] text-zinc-650 leading-normal font-sans">Temperature controls response creativity (0.0 = highly grounded and deterministic).</span>
            </div>

            {/* Document Chunk Size */}
            <div className="flex flex-col gap-1.5 border-t border-white/5 pt-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">RAG Document Chunk Size</label>
                <span className="font-mono text-xs text-cyan-400 font-bold">{chunkSize} tokens</span>
              </div>
              <input 
                type="range"
                min="250"
                max="2000"
                step="250"
                value={chunkSize}
                onChange={(e) => setChunkSize(parseInt(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Chunk Overlap Size */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">RAG Chunk Overlap</label>
                <span className="font-mono text-xs text-cyan-400 font-bold">{chunkOverlap} tokens</span>
              </div>
              <input 
                type="range"
                min="20"
                max="300"
                step="10"
                value={chunkOverlap}
                onChange={(e) => setChunkOverlap(parseInt(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Vector DB Directory */}
            <div className="flex flex-col gap-1.5 border-t border-white/5 pt-4">
              <label className="text-[10px] font-mono text-zinc-500 uppercase font-bold">ChromaDB Path Storage</label>
              <div className="relative">
                <input 
                  type="text"
                  value={dbPath}
                  onChange={(e) => setDbPath(e.target.value)}
                  className="w-full p-3 pr-10 rounded-lg border border-white/10 bg-black/40 text-xs text-white font-mono focus:outline-none focus:border-cyan-500/40"
                />
                <Database className="w-4 h-4 text-zinc-600 absolute right-3.5 top-3.5" />
              </div>
            </div>

          </div>
        </GlassCard>

      </div>

    </div>
  );
}
