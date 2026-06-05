"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/ui/Sidebar";
import dynamic from "next/dynamic";

// Import 3D Background dynamically to keep it active globally in the dashboard
const Scene = dynamic(() => import("@/components/three/Scene"), { ssr: false });

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [timedOut, setTimedOut] = useState(false);

  // Safety timeout — never show spinner for more than 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if ((!loading && !user) || (timedOut && !user)) {
      router.replace("/login");
    }
  }, [user, loading, timedOut, router]);

  if (!user) {
    if (timedOut) {
      // Will redirect via the effect above
      return null;
    }
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#030014] text-white relative">
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-950/10 to-violet-950/10 blur-3xl -z-10" />
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Decrypting Command Links...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#030014] text-[#f4f4f5] relative overflow-hidden">
      {/* 3D scene active in the background */}
      <Scene />
      
      {/* Collapsible Sidebar */}
      <Sidebar />

      {/* Main Content Space */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto relative z-10">
        <main className="flex-1 py-8 px-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
