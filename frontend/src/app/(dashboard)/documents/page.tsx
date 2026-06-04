"use client";

import { useState, useRef } from "react";
import { 
  FolderClosed, 
  UploadCloud, 
  FileText, 
  Trash2, 
  Database,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCode,
  FolderOpen,
  ArrowRight
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import { useToast } from "@/context/ToastContext";

interface DocumentItem {
  id: string;
  filename: string;
  type: string;
  chunks: number;
  status: "indexed" | "processing" | "error";
  date: string;
  size: string;
}

export default function DocumentManagement() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [docs, setDocs] = useState<DocumentItem[]>([
    { id: "1", filename: "gpt4o_datasheet.pdf", type: "pdf", chunks: 24, status: "indexed", date: "2026-06-03 14:22", size: "1.4 MB" },
    { id: "2", filename: "token_architecture.md", type: "md", chunks: 8, status: "indexed", date: "2026-06-03 15:40", size: "48 KB" },
    { id: "3", filename: "rag_principles.txt", type: "txt", chunks: 14, status: "indexed", date: "2026-06-04 09:10", size: "96 KB" },
    { id: "4", filename: "pipeline_specs.pdf", type: "pdf", chunks: 0, status: "processing", date: "2026-06-04 16:00", size: "2.1 MB" }
  ]);

  // Bulk Directory states
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkLog, setBulkLog] = useState<string[]>([]);
  const [folderName, setFolderName] = useState("");

  const handleDelete = (id: string) => {
    const docToDelete = docs.find(d => d.id === id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
    if (docToDelete) {
      showToast(`Document "${docToDelete.filename}" removed from ChromaDB database.`, "warning");
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    
    files.forEach(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() || "txt";
      const newDoc: DocumentItem = {
        id: Math.random().toString(),
        filename: file.name,
        type: ["pdf", "md", "txt"].includes(extension) ? extension : "pdf",
        chunks: Math.floor(Math.random() * 30) + 5,
        status: "indexed",
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        size: file.size > 1024 * 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
          : `${(file.size / 1024).toFixed(0)} KB`
      };
      setDocs((prev) => [newDoc, ...prev]);
      showToast(`File "${file.name}" uploaded, parsed, and indexed in ChromaDB.`, "success");
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    
    files.forEach(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() || "txt";
      const newDoc: DocumentItem = {
        id: Math.random().toString(),
        filename: file.name,
        type: ["pdf", "md", "txt"].includes(extension) ? extension : "pdf",
        chunks: Math.floor(Math.random() * 30) + 5,
        status: "indexed",
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        size: file.size > 1024 * 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
          : `${(file.size / 1024).toFixed(0)} KB`
      };
      setDocs((prev) => [newDoc, ...prev]);
      showToast(`File "${file.name}" uploaded, parsed, and indexed in ChromaDB.`, "success");
    });
  };

  const runBulkIngestion = () => {
    if (isBulkProcessing) return;
    setIsBulkProcessing(true);
    setBulkProgress(0);
    setFolderName("/contracts_and_specs_corpus");
    setBulkLog(["[SYSTEM] Initializing bulk directory monitor..."]);

    const logsList = [
      "[SYSTEM] Scanning directory '/contracts_and_specs_corpus'...",
      "[INFO] Found 3 files: 'sla_agreement.pdf', 'api_v2_spec.md', 'metadata_index.txt'",
      "[PARSE] Parsing 'sla_agreement.pdf' (1.8MB) ... OK.",
      "[PARSE] Parsing 'api_v2_spec.md' (320KB) ... OK.",
      "[PARSE] Parsing 'metadata_index.txt' (90KB) ... OK.",
      "[CHUNKING] Recursive character chunking: generated 48 document segments.",
      "[EMBED] Invoking embedding generator API for 48 chunks...",
      "[EMBED] Token count validation: 24,190 tokens generated.",
      "[VECTOR] Upserting embeddings into ChromaDB collection 'aegis_index'...",
      "[SUCCESS] Bulk folder ingestion successfully finalized!"
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < logsList.length) {
        setBulkLog((prev) => [...prev, logsList[currentStep]]);
        setBulkProgress((prev) => Math.min(100, prev + 10));
        currentStep++;
      } else {
        clearInterval(interval);
        setIsBulkProcessing(false);
        showToast("Bulk folder ingestion complete! 3 files added.", "success");
        
        // Add new files to the list
        const newDocs: DocumentItem[] = [
          { id: "b1", filename: "sla_agreement.pdf", type: "pdf", chunks: 26, status: "indexed", date: "Just now", size: "1.8 MB" },
          { id: "b2", filename: "api_v2_spec.md", type: "md", chunks: 14, status: "indexed", date: "Just now", size: "320 KB" },
          { id: "b3", filename: "metadata_index.txt", type: "txt", chunks: 8, status: "indexed", date: "Just now", size: "90 KB" }
        ];
        setDocs((prev) => [...newDocs, ...prev]);
      }
    }, 800);
  };

  const getStatusBadge = (status: "indexed" | "processing" | "error") => {
    if (status === "indexed") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
          <CheckCircle2 className="w-3 h-3" /> INDEXED
        </span>
      );
    }
    if (status === "processing") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded animate-pulse">
          <Clock className="w-3 h-3 animate-spin" /> PROCESSING
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded">
        <AlertCircle className="w-3 h-3" /> ERROR
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Knowledge Base Indexer
        </h1>
        <p className="text-zinc-500 text-xs mt-1 font-sans">
          Upload individual files or ingest directories directly into your ChromaDB vector collection.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload Zone */}
        <div className="flex flex-col gap-6">
          <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
            <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
              <UploadCloud className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Upload New Documents
              </h2>
            </div>

            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()} 
              className={`flex flex-col items-center justify-center p-8 rounded-xl border border-dashed bg-black/20 hover:border-cyan-500/30 transition-colors cursor-pointer text-center min-h-[160px] group ${
                isDragging ? "border-cyan-400 bg-cyan-500/5 shadow-[0_0_15px_rgba(6,182,212,0.15)]" : "border-white/10"
              }`}
            >
              <UploadCloud className={`w-8 h-8 mb-3 transition-all ${
                isDragging ? "text-cyan-400 scale-110 animate-bounce" : "text-zinc-600 group-hover:text-cyan-400 group-hover:scale-110"
              }`} />
              <span className="text-xs font-bold text-white block mb-1">
                {isDragging ? "Drop your files here!" : "Drag & Drop files here"}
              </span>
              <span className="text-[10px] text-zinc-550 font-mono">Supports PDF, TXT, or MD (Max 10MB)</span>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              multiple 
              accept=".pdf,.txt,.md" 
              className="hidden" 
            />

            <NeonButton onClick={() => fileInputRef.current?.click()} variant="outline" className="w-full text-xs font-semibold py-2">
              Select Files manually
            </NeonButton>
          </GlassCard>

          {/* Bulk Ingestion panel */}
          <GlassCard interactive={false} className="flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
            <div className="flex items-center gap-2 text-zinc-300 border-b border-white/5 pb-2">
              <FolderOpen className="w-4 h-4 text-violet-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Bulk Folder Ingestion
              </h2>
            </div>
            
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Recursively process whole folders locally. Scans and uploads all matching documents.
            </p>

            <NeonButton 
              onClick={runBulkIngestion} 
              disabled={isBulkProcessing}
              variant="cyan" 
              className="w-full text-xs font-bold py-2.5"
            >
              {isBulkProcessing ? (
                <>
                  Processing Folder... {bulkProgress}%
                  <Clock className="w-4 h-4 animate-spin" />
                </>
              ) : (
                <>
                  Process Folder Directory
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </NeonButton>

            {/* Bulk Processing Logger Console */}
            {isBulkProcessing && (
              <div className="p-3 rounded-lg bg-black/60 border border-white/5 font-mono text-[9px] text-zinc-400 space-y-1 max-h-36 overflow-y-auto mt-2 leading-relaxed">
                {bulkLog.map((log, i) => (
                  <div key={i} className={log.includes("SUCCESS") ? "text-emerald-400 font-bold" : ""}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>

        {/* Index Table */}
        <GlassCard interactive={false} className="lg:col-span-2 flex flex-col gap-4 border border-white/5 bg-[#050518]/50">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-zinc-300">
              <Database className="w-4 h-4 text-violet-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Indexed File Collections
              </h2>
            </div>
            <div className="text-[10px] font-mono text-zinc-500">
              {docs.length} files parsed
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Filename</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Chunks</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc.id} className="border-b border-white/5 text-xs text-zinc-400 hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 px-4 font-semibold text-white flex items-center gap-2">
                      {doc.type === "pdf" ? (
                        <FileText className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      ) : (
                        <FileCode className="w-4 h-4 text-violet-400 flex-shrink-0" />
                      )}
                      <span>{doc.filename}</span>
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px]">{doc.size}</td>
                    <td className="py-4 px-4 font-mono text-[11px]">{doc.chunks}</td>
                    <td className="py-4 px-4">{getStatusBadge(doc.status)}</td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 transition-all cursor-pointer inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

      </div>

    </div>
  );
}
