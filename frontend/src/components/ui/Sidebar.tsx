"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { 
  LayoutDashboard, 
  Terminal, 
  FolderClosed, 
  BarChart3, 
  Settings as SettingsIcon, 
  Menu, 
  ChevronLeft,
  ShieldCheck,
  History,
  Key,
  Activity,
  BookOpen
} from "lucide-react";

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Playground", href: "/playground", icon: Terminal },
    { name: "Documents", href: "/documents", icon: FolderClosed },
    { name: "Evaluations", href: "/evaluations", icon: ShieldCheck },
    { name: "Audit Logs", href: "/audit-logs", icon: History },
    { name: "API Keys", href: "/api-keys", icon: Key },
    { name: "System Status", href: "/status", icon: Activity },
    { name: "Developer Docs", href: "/docs", icon: BookOpen },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: SettingsIcon },
  ];

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 72 : 240 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="h-screen sticky top-0 flex flex-col bg-[#050518]/60 border-r border-white/5 backdrop-blur-xl z-30 select-none overflow-hidden"
    >
      {/* Sidebar Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/5">
        <AnimatePresence mode="wait">
          {!isCollapsed ? (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <div className="relative w-6 h-6 rounded-md overflow-hidden border border-white/10 bg-black/40">
                <Image src="/aegis_logo.png" alt="Logo" fill className="object-cover" />
              </div>
              <span className="font-bold text-sm tracking-widest bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                AEGIS<span className="text-cyan-400 font-medium">.RAG</span>
              </span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto flex items-center justify-center"
            >
              <div className="relative w-6 h-6 rounded-md overflow-hidden border border-white/10 bg-black/40">
                <Image src="/aegis_logo.png" alt="Logo" fill className="object-cover" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-colors text-zinc-400 hover:text-white cursor-pointer"
        >
          {isCollapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-3 flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} href={item.href} className="relative group block">
              <div
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 border ${
                  isActive
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                    : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]"
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                
                <AnimatePresence mode="wait">
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs font-semibold tracking-wide font-sans"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Collapsed Tooltip */}
              {isCollapsed && (
                <div className="absolute left-16 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-md bg-black/90 border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {item.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-white/5 flex items-center justify-center">
        {!isCollapsed ? (
          <div className="text-[10px] font-mono text-zinc-500 tracking-wider">
            V1.0.0 &bull; ONLINE
          </div>
        ) : (
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
        )}
      </div>
    </motion.aside>
  );
}
