"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { IconGithub, IconLinkedin, IconArrowUpRight } from "./Icons";

const navLinks = [
  { label: "Works", href: "/#project-index", code: "01" },
  { label: "Capabilities", href: "/#capabilities", code: "02" },
  { label: "Experience", href: "/#experience", code: "03" },
  { label: "Contact", href: "/#contact", code: "04" },
];

interface EditorialNavbarProps {
  githubUrl?: string;
  linkedinUrl?: string;
  showGithub?: boolean;
  showLinkedin?: boolean;
}

export const EditorialNavbar = ({
  githubUrl = "https://github.com/369darshan",
  linkedinUrl = "https://linkedin.com/in/369darshan",
  showGithub = true,
  showLinkedin = true,
}: EditorialNavbarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const hasGithub = showGithub && Boolean(githubUrl);
  const hasLinkedin = showLinkedin && Boolean(linkedinUrl);
  const hasAnySocial = hasGithub || hasLinkedin;

  return (
    <header className="sticky top-0 z-50 w-full bg-[#09090b]/90 backdrop-blur-md border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* BRAND */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          aria-label="Darsh.dev Home"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#ccff00] animate-pulse shadow-[0_0_10px_#ccff00]" />
          <span className="font-mono text-sm font-black tracking-widest uppercase text-white group-hover:text-[#ccff00] transition-colors">
            DARSH.DEV
          </span>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden md:flex items-center gap-6 font-mono text-xs uppercase tracking-widest">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-neutral-400 hover:text-[#ccff00] transition-colors flex items-center gap-1.5 py-1"
            >
              <span className="text-neutral-600">[{item.code}]</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden md:flex items-center gap-3">
          {hasGithub && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="p-2 border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
            >
              <IconGithub className="w-4 h-4" />
            </a>
          )}
          {hasLinkedin && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="p-2 border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
            >
              <IconLinkedin className="w-4 h-4" />
            </a>
          )}
          <Link
            href="/#contact"
            className="px-4 py-2 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-1"
          >
            <span>HIRE ME</span>
            <IconArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* MOBILE TOGGLE */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden px-3 py-1.5 border border-neutral-700 bg-neutral-900 font-mono text-xs uppercase tracking-wider text-white hover:border-[#ccff00] transition-colors"
        >
          {mobileOpen ? "[CLOSE]" : "[MENU]"}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-neutral-800 bg-[#09090b] overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4 font-mono">
              <div className="divide-y divide-neutral-800">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-3 flex items-center justify-between text-sm uppercase tracking-widest text-neutral-200 hover:text-[#ccff00] transition-colors"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-neutral-500">[{item.code}]</span>
                  </Link>
                ))}
              </div>

              <div
                className={`pt-4 border-t border-neutral-800 flex items-center gap-3 ${
                  hasAnySocial ? "justify-between" : "justify-end"
                }`}
              >
                {hasAnySocial && (
                  <div className="flex items-center gap-2">
                    {hasGithub && (
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 border border-neutral-800 bg-neutral-900 text-xs text-neutral-300 hover:border-[#ccff00] hover:text-[#ccff00]"
                      >
                        GITHUB
                      </a>
                    )}
                    {hasLinkedin && (
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 border border-neutral-800 bg-neutral-900 text-xs text-neutral-300 hover:border-[#ccff00] hover:text-[#ccff00]"
                      >
                        LINKEDIN
                      </a>
                    )}
                  </div>
                )}
                <Link
                  href="/#contact"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 bg-[#ccff00] text-black text-xs font-bold uppercase tracking-wider"
                >
                  HIRE ME
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
