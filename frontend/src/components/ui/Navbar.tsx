"use client";

import Link from "next/link";
import Image from "next/image";
import { Terminal, ArrowRight } from "lucide-react";
import NeonButton from "./NeonButton";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/[0.05] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
          <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-white/10 group-hover:border-cyan-500 group-hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all duration-300 bg-black/40">
            <Image 
              src="/aegis_logo.png" 
              alt="AEGIS Logo" 
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>
          <span className="font-sans font-bold text-lg tracking-wider bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent group-hover:text-white transition-all duration-300">
            AEGIS<span className="text-cyan-400 font-medium">.RAG</span>
          </span>
        </Link>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/playground" className="text-sm text-zinc-400 hover:text-cyan-400 hover:neon-glow-text transition-all duration-200">
            Playground
          </Link>
          <Link href="/documents" className="text-sm text-zinc-400 hover:text-cyan-400 hover:neon-glow-text transition-all duration-200">
            Documents
          </Link>
          <Link href="/analytics" className="text-sm text-zinc-400 hover:text-cyan-400 hover:neon-glow-text transition-all duration-200">
            Analytics
          </Link>
          <Link href="/settings" className="text-sm text-zinc-400 hover:text-cyan-400 hover:neon-glow-text transition-all duration-200">
            Settings
          </Link>
        </nav>

        {/* Launch / Profile Actions */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              {/* User indicator */}
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-mono text-zinc-300 font-bold leading-none">{user.displayName || "Aegis User"}</span>
                <span className="text-[8px] font-mono text-zinc-500 leading-normal max-w-[120px] truncate">{user.email}</span>
              </div>
              <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10 bg-black/40 relative flex items-center justify-center">
                {user.photoURL ? (
                  <Image src={user.photoURL} alt="Avatar" fill className="object-cover" />
                ) : (
                  <span className="text-xs font-bold text-cyan-400 font-mono">
                    {(user.email || "A").substring(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              
              <NeonButton onClick={logout} variant="outline" className="h-9 px-4 text-xs font-semibold py-0">
                Log Out
              </NeonButton>
            </>
          ) : (
            <>
              <Link href="/login">
                <NeonButton variant="outline" className="h-9 px-4 text-xs font-semibold py-0">
                  Sign In
                </NeonButton>
              </Link>
              <Link href="/login">
                <NeonButton variant="cyan" className="h-9 px-4 text-xs font-semibold py-0">
                  Launch App
                  <ArrowRight className="w-3.5 h-3.5" />
                </NeonButton>
              </Link>
            </>
          )}
        </div>
        
      </div>
    </header>
  );
}
