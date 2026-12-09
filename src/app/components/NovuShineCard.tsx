"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

interface NovuShineCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: "lime" | "purple" | "cyan" | "amber" | "rose";
  spotlightIntensity?: number;
}

const colorMap = {
  lime: {
    spotlight: "rgba(204, 255, 0, 0.18)",
    bloom: "rgba(204, 255, 0, 0.22)",
    rim: "rgba(204, 255, 0, 0.8)",
    accentText: "text-[#ccff00]",
    badgeBg: "bg-[#ccff00]/10 border-[#ccff00]/30 text-[#ccff00]",
    glowShadow: "shadow-[0_0_35px_rgba(204,255,0,0.18)]"
  },
  purple: {
    spotlight: "rgba(168, 85, 247, 0.22)",
    bloom: "rgba(168, 85, 247, 0.28)",
    rim: "rgba(192, 132, 252, 0.8)",
    accentText: "text-purple-400",
    badgeBg: "bg-purple-500/10 border-purple-500/30 text-purple-300",
    glowShadow: "shadow-[0_0_35px_rgba(168,85,247,0.22)]"
  },
  cyan: {
    spotlight: "rgba(6, 182, 212, 0.20)",
    bloom: "rgba(6, 182, 212, 0.26)",
    rim: "rgba(103, 232, 249, 0.8)",
    accentText: "text-cyan-400",
    badgeBg: "bg-cyan-500/10 border-cyan-500/30 text-cyan-300",
    glowShadow: "shadow-[0_0_35px_rgba(6,182,212,0.20)]"
  },
  amber: {
    spotlight: "rgba(245, 158, 11, 0.22)",
    bloom: "rgba(245, 158, 11, 0.28)",
    rim: "rgba(252, 211, 77, 0.8)",
    accentText: "text-amber-400",
    badgeBg: "bg-amber-500/10 border-amber-500/30 text-amber-300",
    glowShadow: "shadow-[0_0_35px_rgba(245,158,11,0.22)]"
  },
  rose: {
    spotlight: "rgba(244, 63, 94, 0.20)",
    bloom: "rgba(244, 63, 94, 0.26)",
    rim: "rgba(251, 113, 133, 0.8)",
    accentText: "text-rose-400",
    badgeBg: "bg-rose-500/10 border-rose-500/30 text-rose-300",
    glowShadow: "shadow-[0_0_35px_rgba(244,63,94,0.20)]"
  }
};

export const NovuShineCard = ({
  children,
  className = "",
  glowColor = "lime",
  spotlightIntensity = 1
}: NovuShineCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const colors = colorMap[glowColor];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div
      ref={cardRef}
      data-shine="true"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative rounded-2xl border border-white/[0.08] bg-[#0c0d14]/90 backdrop-blur-xl p-6 sm:p-7 overflow-hidden transition-all duration-300 hover:border-white/20 hover:shadow-2xl ${className}`}
      style={{
        boxShadow: isHovered
          ? `0 20px 40px -15px rgba(0,0,0,0.7), inset 0 1px 1px 0 rgba(255,255,255,0.2)`
          : `0 10px 30px -10px rgba(0,0,0,0.5), inset 0 1px 1px 0 rgba(255,255,255,0.1)`
      }}
    >
      {/* 1. TOP SPECULAR RIM REFLECTION (NOVU TRADEMARK SHINE) */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-20" />
      <div 
        className="absolute top-0 inset-x-8 h-[2px] blur-sm transition-opacity duration-500 pointer-events-none z-20"
        style={{
          background: `linear-gradient(90deg, transparent, ${colors.rim}, transparent)`,
          opacity: isHovered ? 1 : 0.6
        }}
      />

      {/* 2. TOP-CENTER VOLUMETRIC ATMOSPHERIC BLOOM */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-48 rounded-full blur-[75px] pointer-events-none transition-opacity duration-700 z-0"
        style={{
          backgroundColor: colors.bloom,
          opacity: isHovered ? 0.9 : 0.5
        }}
      />

      {/* 3. DYNAMIC INTERACTIVE SPOTLIGHT (FOLLOWS CURSOR) */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300 z-10"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(450px circle at ${mousePos.x}px ${mousePos.y}px, ${colors.spotlight}, transparent 70%)`
        }}
      />

      {/* 4. SUBTLE RADIAL BORDER HIGHLIGHT RIGHT UNDER CURSOR */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300 z-10"
        style={{
          opacity: isHovered ? 0.6 : 0,
          boxShadow: `inset 0 0 0 1px ${colors.rim}`
        }}
      />

      {/* 5. CARD CONTENT */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        {children}
      </div>
    </div>
  );
};
