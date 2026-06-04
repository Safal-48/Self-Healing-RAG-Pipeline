"use client";

import { motion } from "framer-motion";

interface AccuracyGaugeProps {
  value: number; // 0.0 to 1.0
  size?: number;
}

export default function AccuracyGauge({ value = 0.0, size = 180 }: AccuracyGaugeProps) {
  const percentage = Math.round(value * 100);
  
  // SVG circle calculations
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value * circumference);

  // Pick color scale based on confidence value
  const getColor = (val: number) => {
    if (val >= 0.8) return "stroke-emerald-400"; // Great
    if (val >= 0.6) return "stroke-amber-400";   // Average
    return "stroke-rose-400";                   // Poor/Hallucinated
  };

  const getGlowColor = (val: number) => {
    if (val >= 0.8) return "rgba(16, 185, 129, 0.4)";
    if (val >= 0.6) return "rgba(245, 158, 11, 0.4)";
    return "rgba(244, 63, 94, 0.4)";
  };

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      
      {/* Outer SVG ring */}
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track circle (dim background) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-white/[0.03] fill-transparent"
          strokeWidth={strokeWidth}
        />
        
        {/* Active glowing indicator */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={`fill-transparent transition-all duration-1000 ${getColor(value)}`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 6px ${getGlowColor(value)})`,
          }}
        />
      </svg>

      {/* Internal Value Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.span
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-4xl font-extrabold font-mono text-white tracking-tighter"
        >
          {percentage}%
        </motion.span>
        <span className="text-[9px] font-mono tracking-widest text-zinc-500 uppercase mt-1">
          Grounding
        </span>
      </div>
      
    </div>
  );
}
