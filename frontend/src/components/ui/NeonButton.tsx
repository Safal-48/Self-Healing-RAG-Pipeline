"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, HTMLMotionProps } from "framer-motion";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface NeonButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode;
  variant?: "cyan" | "violet" | "outline";
  magnetic?: boolean;
}

export default function NeonButton({
  children,
  onClick,
  className,
  variant = "cyan",
  magnetic = true,
  disabled = false,
  ...props
}: NeonButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Motion values for magnetic effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs for translation
  const springX = useSpring(x, { stiffness: 120, damping: 15 });
  const springY = useSpring(y, { stiffness: 120, damping: 15 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (disabled || !magnetic || !ref.current) return;
    const { clientX, clientY } = e;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate distance and scale it down
    const pullX = (clientX - centerX) * 0.22;
    const pullY = (clientY - centerY) * 0.22;

    x.set(pullX);
    y.set(pullY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  // Variant styling classes
  const variantStyles = {
    cyan: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-transparent shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.65)]",
    violet: "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-[0_0_15px_rgba(139,92,246,0.3)] hover:shadow-[0_0_25px_rgba(139,92,246,0.65)]",
    outline: "bg-transparent text-white border border-white/20 hover:border-cyan-500/50 hover:bg-cyan-500/5 hover:shadow-[0_0_15px_rgba(6,182,212,0.15)]",
  };

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        x: springX,
        y: springY,
      }}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className={twMerge(
        "relative px-6 py-3 rounded-xl font-medium text-sm tracking-wide transition-all duration-300 border focus:outline-none flex items-center justify-center gap-2 cursor-pointer z-10 select-none overflow-hidden",
        variantStyles[variant],
        disabled && "opacity-45 pointer-events-none cursor-not-allowed hover:shadow-none",
        className
      )}
      {...props}
    >
      {/* Gloss reflection overlay */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/10 to-transparent transform -skew-x-12 -translate-x-full hover:animate-[shimmer_1.5s_ease-in-out_infinite]" />
      
      {/* Button content */}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
