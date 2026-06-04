"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, Mail, Lock, UserPlus, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import dynamic from "next/dynamic";
import { useToast } from "@/context/ToastContext";

const Scene = dynamic(() => import("@/components/three/Scene"), { ssr: false });

export default function RegisterPage() {
  const { user, loading, signUpWithEmail, isMockMode } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user && !loading) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    if (password !== confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }

    if (password.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail(email, password);
      router.push("/dashboard");
    } catch (err) {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-6 bg-[#030014]">
      {/* Background 3D Canvas */}
      <Scene shape="torus" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-md">
        
        {/* Logo Shield */}
        <div className="flex flex-col items-center mb-6">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.15)] mb-3"
          >
            <ShieldCheck className="w-6 h-6 text-cyan-400 animate-pulse" />
          </motion.div>
          
          <h1 className="font-mono text-xs font-bold uppercase tracking-widest text-zinc-500 mb-1">
            AEGIS Command Gateway
          </h1>
          <p className="text-[10px] font-sans text-zinc-400">
            {isMockMode ? "Demo Mode (Local Authentication)" : "Firebase Security Layer Connected"}
          </p>
        </div>

        {/* Glassmorphic Register Card */}
        <GlassCard interactive={false} neonBorder="cyan" className="p-8 border border-white/5 bg-[#050518]/70 backdrop-blur-2xl">
          
          {/* Back button */}
          <Link href="/login" className="text-[10px] font-mono text-zinc-500 hover:text-cyan-400 transition-colors inline-flex items-center gap-1.5 mb-4 uppercase tracking-wider">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to login
          </Link>

          <h2 className="text-xl font-extrabold text-white tracking-tight mb-6">
            Create Account
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-mono font-bold uppercase text-zinc-500 tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-black/40 border border-white/5 hover:border-white/10 focus:border-cyan-500/30 focus:shadow-[0_0_10px_rgba(6,182,212,0.05)] rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-zinc-600 outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-mono font-bold uppercase text-zinc-500 tracking-wider">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-black/40 border border-white/5 hover:border-white/10 focus:border-cyan-500/30 focus:shadow-[0_0_10px_rgba(6,182,212,0.05)] rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-zinc-600 outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-mono font-bold uppercase text-zinc-500 tracking-wider">Confirm Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full bg-black/40 border border-white/5 hover:border-white/10 focus:border-cyan-500/30 focus:shadow-[0_0_10px_rgba(6,182,212,0.05)] rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-zinc-600 outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <NeonButton
              type="submit"
              variant="cyan"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl font-bold text-xs mt-2 justify-center"
            >
              {submitting ? "Deploying account..." : "Sign Up"}
              <UserPlus className="w-4 h-4 ml-1.5" />
            </NeonButton>
          </form>

        </GlassCard>
      </div>
    </div>
  );
}
