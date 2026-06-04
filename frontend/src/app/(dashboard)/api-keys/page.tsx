"use client";

import { useState } from "react";
import { Key, Copy, Check, Plus, Trash2, ShieldCheck, Globe, HelpCircle, Activity } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import { useToast } from "@/context/ToastContext";

interface ApiKey {
  id: string;
  name: string;
  secret: string;
  scope: string;
  created: string;
  lastUsed: string;
}

export default function ApiKeysPage() {
  const { showToast } = useToast();
  const [keys, setKeys] = useState<ApiKey[]>([
    {
      id: "KEY-01",
      name: "Production Gateway",
      secret: "ae_live_839a2d8f921ab07e",
      scope: "read/write",
      created: "2026-05-10",
      lastUsed: "2026-06-04 16:10"
    },
    {
      id: "KEY-02",
      name: "Staging Test Environment",
      secret: "ae_test_109c3d4a23b9d012",
      scope: "read-only",
      created: "2026-05-22",
      lastUsed: "2026-06-03 12:45"
    }
  ]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScope, setNewKeyScope] = useState("read/write");
  const [webhookUrl, setWebhookUrl] = useState("https://api.myplatform.com/v1/webhooks/aegis");

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    showToast("API Key copied to clipboard!", "success");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const generateKey = () => {
    if (!newKeyName.trim()) {
      showToast("Please enter a key identifier name", "error");
      return;
    }

    const randomBytes = Array.from({ length: 16 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    
    const prefix = newKeyScope === "read-only" ? "ae_test_" : "ae_live_";
    const secret = `${prefix}${randomBytes}`;

    const newKey: ApiKey = {
      id: `KEY-${Date.now().toString().slice(-2)}`,
      name: newKeyName,
      secret,
      scope: newKeyScope,
      created: new Date().toISOString().split("T")[0],
      lastUsed: "Never"
    };

    setKeys([...keys, newKey]);
    setNewKeyName("");
    showToast("New API Key generated successfully!", "success");
  };

  const revokeKey = (id: string) => {
    setKeys(keys.filter((k) => k.id !== id));
    showToast("API Key revoked and deleted", "warning");
  };

  const saveWebhook = () => {
    showToast("Webhook URL updated successfully!", "success");
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          API Key Management
        </h1>
        <p className="text-zinc-500 text-xs mt-1 font-mono">
          Authorize secondary applications and handle token rate limits dynamically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Active Keys list & Webhook forms */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* API Keys Table */}
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Key className="w-4.5 h-4.5 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Active Authorization Keys
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              {keys.map((k, idx) => (
                <div key={k.id} className="p-4 rounded-xl border border-white/5 bg-white/[0.01] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-bold text-xs text-white">{k.name}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border ${
                        k.scope === "read/write" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                      }`}>
                        {k.scope}
                      </span>
                    </div>
                    <code className="text-[10px] font-mono text-zinc-400 bg-black/40 px-2 py-1 rounded truncate select-all">
                      {k.secret}
                    </code>
                    <span className="text-[9px] font-mono text-zinc-500">
                      Created: {k.created} &bull; Last Used: {k.lastUsed}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => copyToClipboard(k.secret, idx)}
                      className="p-2 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => revokeKey(k.id)}
                      className="p-2 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-rose-500/10 hover:border-rose-500/30 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {keys.length === 0 && (
                <div className="text-center py-6 text-zinc-500 text-xs font-sans">
                  No active API keys found. Generate a key to begin integration.
                </div>
              )}
            </div>
          </GlassCard>

          {/* Webhook Configuration */}
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Globe className="w-4.5 h-4.5 text-violet-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Self-Healing Webhook Notifications
              </h2>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Post JSON events payload to your server URL automatically whenever Critic audits detect hallucinations or run loops.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 mt-1">
              <input
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-black/40 text-white placeholder-zinc-500 text-xs font-mono focus:outline-none focus:border-cyan-500/55 transition-all"
              />
              <NeonButton variant="cyan" onClick={saveWebhook} className="py-2.5 px-5 font-bold text-xs whitespace-nowrap self-stretch sm:self-auto">
                Save Webhook
              </NeonButton>
            </div>
          </GlassCard>

        </div>

        {/* Right Side: Key Generation Form & Quota progress bar */}
        <div className="flex flex-col gap-6">
          
          {/* Key Generator Form */}
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <Plus className="w-4.5 h-4.5 text-fuchsia-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Create New API Key
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase">Key Name Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. Production Frontend App"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-white/5 bg-black/40 text-white text-xs font-sans placeholder-zinc-650 focus:outline-none focus:border-cyan-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase">Scope Permission</label>
                <select
                  value={newKeyScope}
                  onChange={(e) => setNewKeyScope(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-white/5 bg-black/40 text-white text-xs font-mono focus:outline-none focus:border-cyan-500/40 cursor-pointer"
                >
                  <option value="read/write">read / write (Full Gateway access)</option>
                  <option value="read-only">read-only (Telemetry statistics only)</option>
                </select>
              </div>

              <NeonButton variant="cyan" onClick={generateKey} className="w-full text-xs font-semibold py-2.5 mt-2">
                Generate API Key
              </NeonButton>
            </div>
          </GlassCard>

          {/* Quota Limits Progress Card */}
          <GlassCard interactive={false} className="border border-white/5 bg-[#050518]/50 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <Activity className="w-4.5 h-4.5 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-300">
                Monthly Usage Quota
              </h2>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                <span>RAG API Requests</span>
                <span className="font-bold text-white">4,281 / 10,000 reqs</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/40 border border-white/5 overflow-hidden">
                <div className="h-full bg-cyan-400 rounded-full" style={{ width: "42.8%" }} />
              </div>

              <div className="flex justify-between text-[10px] font-mono text-zinc-400 pt-2">
                <span>Ingested File Quota</span>
                <span className="font-bold text-white">35 MB / 100 MB</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/40 border border-white/5 overflow-hidden">
                <div className="h-full bg-violet-400 rounded-full" style={{ width: "35%" }} />
              </div>
            </div>
          </GlassCard>

        </div>

      </div>

    </div>
  );
}
