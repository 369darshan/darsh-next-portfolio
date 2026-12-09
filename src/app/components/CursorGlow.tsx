"use client";

import React, { useEffect, useState } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";

export const CursorGlow = () => {
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isOverShine, setIsOverShine] = useState(false);

  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  // Smooth, fluid spring physics for organic motion
  const springX = useSpring(mouseX, { damping: 30, stiffness: 260 });
  const springY = useSpring(mouseY, { damping: 30, stiffness: 260 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    setMounted(true);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible((prev) => (prev ? prev : true));

      // Detect if cursor is inside any element with its own shine/spotlight
      const target = e.target as HTMLElement | null;
      const shineParent = target?.closest(
        '[data-shine="true"], [data-no-cursor-glow="true"], .novu-shine-card, [data-tilt-card="true"], .shine-area'
      );

      setIsOverShine(!!shineParent);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
      setIsOverShine(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [mouseX, mouseY]);

  if (!mounted) return null;

  // Fade out completely when hovering over cards that have their own shine
  const activeOpacity = isVisible && !isOverShine ? 1 : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* 
        ORGANIC DIFFUSE WHITE ATMOSPHERIC SHEEN
        Non-circular, wide elliptical geometry with heavy 70px blur 
        and ultra-smooth falloff to avoid harsh rings or circular flashlight bubbles.
      */}
      <motion.div
        className="absolute rounded-[45%]"
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          width: 750,
          height: 480,
          opacity: activeOpacity,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.03) 35%, rgba(255, 255, 255, 0.008) 60%, transparent 75%)",
          filter: "blur(65px)",
          transform: "translate(-50%, -50%) rotate(-10deg)",
          transition: "opacity 0.25s ease-out",
        }}
      />

      {/* 
        SECONDARY SOFT COMPACT SHEEN
        Gently lifts the surface texture around cursor path without any sharp circle.
      */}
      <motion.div
        className="absolute rounded-[50%]"
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          width: 320,
          height: 220,
          opacity: activeOpacity,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.02) 45%, transparent 70%)",
          filter: "blur(40px)",
          transition: "opacity 0.22s ease-out",
        }}
      />
    </div>
  );
};

