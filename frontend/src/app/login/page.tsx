"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, Mail, Lock, LogIn, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import GlassCard from "@/components/ui/GlassCard";
import NeonButton from "@/components/ui/NeonButton";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("@/components/three/Scene"), { ssr: false });

const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

export default function LoginPage() {
  const { user, loading, signInWithEmail, signInWithGoogle, isMockMode } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
      router.push("/dashboard");
    } catch (err) {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    try {
      await signInWithGoogle();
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

        {/* Glassmorphic Login Card */}
        <GlassCard interactive={false} neonBorder="cyan" className="p-8 border border-white/5 bg-[#050518]/70 backdrop-blur-2xl">
          <h2 className="text-xl font-extrabold text-white tracking-tight mb-6">
            Sign In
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
                  placeholder="••••••••"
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
              {submitting ? "Establishing session..." : "Access Console"}
              <LogIn className="w-4 h-4 ml-1.5" />
            </NeonButton>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 py-4">
            <span className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono uppercase text-zinc-600">or use single sign-on</span>
            <span className="flex-1 h-px bg-white/5" />
          </div>

          {/* Google Sign In */}
          <NeonButton
            onClick={handleGoogleSignIn}
            disabled={submitting}
            variant="outline"
            className="w-full py-3.5 rounded-xl font-bold text-xs justify-center gap-2"
          >
            <GoogleIcon />
            Continue with Google
          </NeonButton>

          {/* Register Link */}
          <div className="text-center mt-6">
            <span className="text-xs text-zinc-500">Don't have an account? </span>
            <Link href="/register" className="text-xs text-cyan-400 hover:text-cyan-300 font-bold transition-colors inline-flex items-center gap-0.5">
              Sign up free
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </GlassCard>
      </div>
    </div>
  );
}
