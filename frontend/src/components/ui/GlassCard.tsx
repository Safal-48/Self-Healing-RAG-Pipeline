"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  className?: string;
  delay?: number;
  neonBorder?: "cyan" | "violet" | "emerald" | "amber" | "rose" | "none";
  interactive?: boolean;
}

export default function GlassCard({
  children,
  className,
  delay = 0,
  neonBorder = "none",
  interactive = true,
  ...props
}: GlassCardProps) {
  const borderClasses = {
    cyan: "hover:border-neon-cyan/40 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]",
    violet: "hover:border-neon-violet/40 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]",
    emerald: "hover:border-neon-emerald/40 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]",
    amber: "hover:border-neon-amber/40 hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]",
    rose: "hover:border-neon-rose/40 hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]",
    none: "",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.16, 1, 0.3, 1], // Custom cubic bezier for premium feel
      }}
      whileHover={
        interactive
          ? {
              y: -5,
              scale: 1.02,
              transition: { duration: 0.3 },
            }
          : undefined
      }
      className={twMerge(
        "glass-panel rounded-2xl p-6 transition-all duration-300 relative overflow-hidden",
        borderClasses[neonBorder],
        interactive && "cursor-pointer",
        className
      )}
      {...props}
    >
      {/* Dynamic glow overlay for subtle lighting */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.02] to-transparent pointer-events-none" />
      {children}
    </motion.div>
  );
}
