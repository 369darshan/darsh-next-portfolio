"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { EditorialNavbar } from "./EditorialNavbar";
import { NovuShineCard } from "./NovuShineCard";
import { CursorGlow } from "./CursorGlow";
import { ExperienceSkillsSection } from "./ExperienceSkillsSection";
import { ContactSection } from "./ContactSection";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconCheck,
  IconCopy,
} from "./Icons";
import type {
  ExperienceItem,
  ProjectRecord,
  SiteConfig,
  SkillGroupRecord,
} from "@/lib/schemas";

interface HomeClientProps {
  projects: ProjectRecord[];
  site: SiteConfig;
  experience: ExperienceItem[];
  skills: SkillGroupRecord[];
}

export function HomeClient({
  projects,
  site,
  experience,
  skills,
}: HomeClientProps) {
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [selectedProject, setSelectedProject] =
    useState<ProjectRecord | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const emailAddress = site.hero.email;

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(emailAddress);
        copied = true;
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = emailAddress;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      }
    } catch {
      copied = false;
    }

    if (!copied) return;

    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }
    setCopiedEmail(true);
    copyTimeoutRef.current = setTimeout(() => {
      setCopiedEmail(false);
      copyTimeoutRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject]);

  const editorialProjects = projects.map((rawItem, idx) => ({
    index: String(idx + 1).padStart(2, "0"),
    title: rawItem.title.toUpperCase(),
    category: rawItem.category,
    year: rawItem.year,
    desc: rawItem.desc,
    stack: rawItem.stack,
    link: rawItem.link,
    img: rawItem.img,
    rawItem,
  }));

  const activeProject =
    editorialProjects[activeProjectIndex] ?? editorialProjects[0];

  const agriProject = projects.find((p) => p.id === 6 || p.slug === "agriadmin");
  const agriShotCount = agriProject?.details.images.length ?? 11;

  const tickerRepeated = [...site.ticker, ...site.ticker];

  return (
    <div className="relative min-h-screen bg-[#09090b] text-[#f4f4f0] font-sans selection:bg-[#ccff00] selection:text-black overflow-x-clip">
      <CursorGlow />
      <EditorialNavbar
        githubUrl={site.socials.githubUrl}
        linkedinUrl={site.socials.linkedinUrl}
        showGithub={site.socials.showGithub}
        showLinkedin={site.socials.showLinkedin}
      />

      {/* CONTINUOUS RUNNING TICKER */}
      <div className="border-b border-neutral-800 bg-black overflow-hidden py-3 font-mono text-xs uppercase tracking-widest text-neutral-400">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 18, ease: "linear", repeat: Infinity }}
          className="flex whitespace-nowrap gap-8 w-max"
        >
          {tickerRepeated.map((entry, idx) => (
            <React.Fragment key={`${entry}-${idx}`}>
              <span>{entry}</span>
              <span className="text-[#ccff00]">✦</span>
            </React.Fragment>
          ))}
        </motion.div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-28">
        {/* HERO SECTION */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-4 text-xs font-mono text-neutral-400">
            <span>{site.hero.indexCode}</span>
            <span className="text-[#ccff00]">
              {site.hero.availabilityStatus}
            </span>
            <span>{site.hero.locationLabel}</span>
          </div>

          <div className="space-y-6">
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.95]">
              {site.hero.headlinePrefix}{" "}
              <span className="text-[#ccff00] italic">
                {site.hero.headlineAccent}
              </span>{" "}
              {site.hero.headlineSuffix}
            </h1>
            <p className="text-lg sm:text-2xl text-neutral-400 max-w-3xl font-light leading-relaxed">
              {site.hero.bio}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <a
              href="#project-index"
              className="px-8 py-4 bg-[#ccff00] text-black font-mono text-sm font-bold uppercase tracking-wider hover:bg-white transition-colors"
            >
              Browse Works [{String(editorialProjects.length).padStart(2, "0")}]
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-8 py-4 border border-neutral-700 bg-neutral-900 text-white font-mono text-sm font-bold uppercase tracking-wider hover:border-white transition-colors flex items-center gap-2"
            >
              {copiedEmail ? (
                <IconCheck className="w-4 h-4 text-[#ccff00]" />
              ) : (
                <IconCopy className="w-4 h-4" />
              )}
              <span>{copiedEmail ? "COPIED" : "COPY EMAIL"}</span>
            </button>
          </div>

          {/* DEVELOPER TERMINAL STATUS WIDGET WITH NOVU SHINE EFFECT */}
          <NovuShineCard glowColor="lime" className="mt-8 !p-0 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/60">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
                <span className="ml-2 font-mono text-xs text-neutral-400">
                  {site.terminal.workspacePrompt}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-[#ccff00] inline-block animate-pulse" />
                <span>{site.terminal.runtimeBadge}</span>
              </div>
            </div>

            <div className="p-4 sm:p-6 font-mono text-xs sm:text-sm text-neutral-300 space-y-4">
              <div className="flex items-center gap-2 text-[#ccff00]">
                <span>$</span>
                <span className="text-white">
                  darsh-cli status --active-stack
                </span>
              </div>
              <p className="text-neutral-400 pl-4 leading-relaxed">
                {site.terminal.coreStackText}
              </p>
              <div className="flex items-center gap-2 text-[#ccff00] pt-1">
                <span>$</span>
                <span className="text-white">darsh-cli metrics</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pl-4 pt-1">
                {site.terminal.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="p-3 rounded-lg bg-white/[0.03] border border-white/10 hover:border-[#ccff00]/40 transition-colors"
                  >
                    <div className="text-[11px] text-neutral-400 uppercase tracking-wider">
                      {metric.label}
                    </div>
                    <div className="text-lg font-bold text-white mt-1">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </NovuShineCard>
        </section>

        {/* SELECTED WORKS */}
        <section id="project-index" className="scroll-mt-24 space-y-8">
          <div className="flex items-end justify-between border-b-2 border-neutral-700 pb-4">
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">
              SELECTED WORKS{" "}
              <span className="text-neutral-500 font-mono text-lg">
                {site.sections.worksYearRange}
              </span>
            </h2>
            <span className="font-mono text-xs text-neutral-400 hidden sm:inline">
              HOVER ROWS TO PREVIEW · CLICK TO INSPECT
            </span>
          </div>

          {editorialProjects.length > 0 && activeProject ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: INTERACTIVE PROJECT LIST */}
              <div className="lg:col-span-7 divide-y divide-neutral-800">
                {editorialProjects.map((p, idx) => {
                  const isActive = activeProjectIndex === idx;
                  return (
                    <div
                      key={p.rawItem.id}
                      onMouseEnter={() => setActiveProjectIndex(idx)}
                      onClick={() => {
                        setActiveProjectIndex(idx);
                        setSelectedProject(p.rawItem);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveProjectIndex(idx);
                          setSelectedProject(p.rawItem);
                        }
                      }}
                      className={`py-5 cursor-pointer transition-colors group flex flex-col gap-2 ${
                        isActive
                          ? "text-[#ccff00]"
                          : "text-neutral-300 hover:text-white"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-4 min-w-0">
                          <span className="font-mono text-xs text-neutral-500 shrink-0">
                            [{p.index}]
                          </span>
                          <h3 className="text-xl sm:text-2xl font-bold tracking-tight uppercase group-hover:translate-x-1 transition-transform truncate">
                            {p.title}
                          </h3>
                        </div>
                        <span className="font-mono text-xs text-neutral-400 shrink-0">
                          {p.year}
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-mono text-neutral-400 pl-9">
                        <span>{p.category}</span>
                        <span className="text-neutral-500">{p.stack}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* RIGHT: DYNAMIC STICKY PREVIEW CARD */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 border border-neutral-800 bg-neutral-950 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400 border-b border-neutral-800 pb-3">
                  <span>PREVIEW // [{activeProject.index}]</span>
                  <span className="text-[#ccff00]">
                    {activeProject.category}
                  </span>
                </div>

                <div className="relative h-60 w-full overflow-hidden border border-neutral-800 bg-black">
                  <Image
                    src={activeProject.img}
                    alt={activeProject.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top"
                  />
                </div>

                <div className="space-y-2">
                  <h4 className="text-xl font-bold text-white uppercase">
                    {activeProject.title}
                  </h4>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {activeProject.desc}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/project/${activeProject.rawItem.id}`}
                    className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-mono font-bold uppercase tracking-wider text-white transition-colors flex items-center gap-1"
                  >
                    <span>FULL CASE STUDY</span>
                    <IconArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(activeProject.rawItem)}
                    className="px-4 py-2 border border-neutral-700 bg-neutral-900 hover:border-white text-xs font-mono font-bold uppercase tracking-wider text-neutral-200 transition-colors"
                  >
                    QUICK MODAL
                  </button>
                  {activeProject.link && (
                    <a
                      href={activeProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#ccff00] text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-1"
                    >
                      <span>LIVE DEMO</span>
                      <IconArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-neutral-800 bg-neutral-950 p-8 font-mono text-xs text-neutral-400">
              No published works available right now.
            </div>
          )}
        </section>

        {/* BENTO GRIDS AT NOVU STYLE // ILLUMINATED ARCHITECTURE */}
        <section id="capabilities" className="scroll-mt-24 space-y-8">
          <div className="flex items-end justify-between border-b-2 border-neutral-700 pb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#ccff00] block mb-1">
                [BENTO ARCHITECTURE // NOVU SHINE]
              </span>
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
                ENGINEERING CAPABILITIES
              </h2>
            </div>
            <span className="font-mono text-xs text-neutral-400 hidden sm:inline">
              INTERACTIVE SPOTLIGHT &amp; SPECULAR GLASS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* CARD 1: ALGORITHM ENGINE (LIME) */}
            <NovuShineCard
              glowColor="lime"
              className="md:col-span-12 lg:col-span-4 min-h-[320px] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30 shadow-[0_0_15px_rgba(204,255,0,0.15)]">
                    Active 60 FPS
                  </span>
                  <span className="text-xs font-mono text-neutral-400">
                    O(n log n)
                  </span>
                </div>

                <div className="h-28 w-full rounded-xl bg-black/50 border border-white/10 p-3 flex items-end justify-between gap-1 mb-4 overflow-hidden relative shadow-inner">
                  {[
                    28, 45, 18, 72, 90, 35, 60, 85, 40, 95, 65, 30, 80, 50, 70,
                  ].map((h, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: [
                          `${h}%`,
                          `${Math.max(15, (h * 1.3) % 100)}%`,
                          `${h}%`,
                        ],
                      }}
                      transition={{
                        duration: 2.2 + (i % 3) * 0.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className={`w-full rounded-t-sm ${
                        i === 4 || i === 9
                          ? "bg-[#ccff00] shadow-[0_0_12px_#ccff00]"
                          : "bg-neutral-600/50"
                      }`}
                      style={{ height: `${h}%` }}
                    />
                  ))}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                </div>

                <h3 className="text-xl font-bold uppercase tracking-tight text-white mb-1.5">
                  Algorithm Visualizer
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-light">
                  Interactive step execution of quick, merge, and bubble sort
                  algorithms with dynamic runtime speed control.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  Visutation Engine
                </span>
                <a
                  href="https://darsh-visutation.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-[#ccff00] hover:underline flex items-center gap-1 font-bold"
                >
                  <span>Launch Demo</span>
                  <IconArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </NovuShineCard>

            {/* CARD 2: EVENT-DRIVEN NOTIFICATIONS (PURPLE) */}
            <NovuShineCard
              glowColor="purple"
              className="md:col-span-12 lg:col-span-4 min-h-[320px] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-purple-500/10 text-purple-300 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                    Real-Time Events
                  </span>
                  <span className="text-xs font-mono text-neutral-400">
                    Webhooks
                  </span>
                </div>

                <div className="h-28 w-full rounded-xl bg-black/50 border border-white/10 p-4 flex flex-col items-center justify-center relative mb-4 overflow-hidden shadow-inner">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.6)] border border-purple-300/40 mb-2">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                      />
                    </svg>
                  </div>
                  <div className="text-[11px] font-mono text-purple-300 bg-purple-950/70 px-3 py-0.5 rounded-full border border-purple-800">
                    Conditional Workflow Trigger
                  </div>
                </div>

                <h3 className="text-xl font-bold uppercase tracking-tight text-white mb-1.5">
                  Event Triggers &amp; Auth
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-light">
                  Asynchronous webhook dispatchers, customer notification
                  pipelines, and Clerk session management.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  Clerk · Node · Webhooks
                </span>
                <span className="text-xs font-mono text-purple-400 font-bold">
                  99.9% Uptime
                </span>
              </div>
            </NovuShineCard>

            {/* CARD 3: STRICT SCHEMA CONTRACTS (CYAN) */}
            <NovuShineCard
              glowColor="cyan"
              className="md:col-span-12 lg:col-span-4 min-h-[320px] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                    Strict Schemas
                  </span>
                  <span className="text-xs font-mono text-neutral-400">
                    Zod + Prisma
                  </span>
                </div>

                <div className="h-28 w-full rounded-xl bg-black/50 border border-white/10 p-4 flex flex-col items-center justify-center relative mb-4 overflow-hidden shadow-inner">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_35px_rgba(6,182,212,0.55)] border border-cyan-300/40 mb-1.5">
                    <span className="font-mono text-xs font-black text-white">
                      JSON
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-cyan-300">
                    Type-Safe Schema Validation
                  </div>
                </div>

                <h3 className="text-xl font-bold uppercase tracking-tight text-white mb-1.5">
                  Type-Safe API Contracts
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-light">
                  Strict input validation, relational database migrations, and
                  type inference across server actions and clients.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  TypeScript · Prisma · MySQL
                </span>
                <span className="text-xs font-mono text-cyan-400 font-bold">
                  100% Type-Safe
                </span>
              </div>
            </NovuShineCard>

            {/* CARD 4: AGRIKART & ADMIN SUITE (AMBER - WIDE) */}
            <NovuShineCard
              glowColor="amber"
              className="md:col-span-12 lg:col-span-7 min-h-[320px] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                    Enterprise Marketplace Architecture
                  </span>
                  <span className="text-xs font-mono text-neutral-400">
                    Full Stack System
                  </span>
                </div>

                <div className="rounded-xl bg-black/60 border border-white/10 p-4 space-y-3 mb-4 shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px] font-mono text-neutral-400">
                    <span>INVENTORY STATUS: OPTIMAL</span>
                    <span className="text-amber-400">
                      {agriShotCount} PRODUCTION MODULES
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                      <div className="text-[10px] text-neutral-400 font-mono">
                        ORDER FULFILLMENT
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        Automated
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                      <div className="text-[10px] text-neutral-400 font-mono">
                        STOCK ALERTS
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        Real-Time
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                      <div className="text-[10px] text-neutral-400 font-mono">
                        ROLE PERMISSIONS
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        Admin &amp; Buyer
                      </div>
                    </div>
                  </div>
                </div>

                <h3 className="text-2xl font-bold uppercase tracking-tight text-white mb-1.5">
                  agriKart Enterprise &amp; Admin Suite
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-light">
                  A high-throughput agricultural marketplace supporting product
                  catalogs, batch invoice generation, inventory low-stock
                  notifications, and customer role hierarchies.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  Next.js 14 · MongoDB · Tailwind CSS
                </span>
                <Link
                  href={agriProject ? `/project/${agriProject.id}` : "/#project-index"}
                  className="text-xs font-mono text-amber-400 hover:underline flex items-center gap-1 font-bold"
                >
                  <span>Inspect {agriShotCount} Screenshots</span>
                  <IconArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </NovuShineCard>

            {/* CARD 5: 3D GRAPHICS & THREE.JS (ROSE) */}
            <NovuShineCard
              glowColor="rose"
              className="md:col-span-12 lg:col-span-5 min-h-[320px] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]">
                    Creative WebGL
                  </span>
                  <span className="text-xs font-mono text-neutral-400">
                    60 FPS Native
                  </span>
                </div>

                <div className="h-32 w-full rounded-xl bg-black/60 border border-white/10 p-4 flex flex-col items-center justify-center relative mb-4 overflow-hidden shadow-inner">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 to-purple-600 flex items-center justify-center shadow-[0_0_35px_rgba(244,63,94,0.6)] border border-rose-300/40 mb-2">
                    <svg
                      className="w-8 h-8 text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 17 12 22 22 17" />
                      <polyline points="2 12 12 17 22 12" />
                    </svg>
                  </div>
                  <div className="text-[11px] font-mono text-rose-300">
                    GPU-Accelerated Shaders &amp; Physics
                  </div>
                </div>

                <h3 className="text-xl font-bold uppercase tracking-tight text-white mb-1.5">
                  Three.js &amp; Custom GLSL
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-light">
                  Interactive 3D geometry manipulation, particle
                  constellations, dynamic lighting, and custom GLSL vertex
                  distortion shaders.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  Three.js · R3F · Framer Motion 3D
                </span>
                <span className="text-xs font-mono text-rose-400 font-bold">
                  Hardware Accelerated
                </span>
              </div>
            </NovuShineCard>
          </div>
        </section>

        {/* EXPERIENCE & TECHNICAL MATRIX */}
        <ExperienceSkillsSection
          experienceTimeline={experience}
          skillGroups={skills}
          periodRange={site.sections.experiencePeriodRange}
        />

        {/* BRUTALIST MANIFESTO & PRINCIPLES WITH NOVU SHINE CARDS */}
        <section className="border-t-2 border-neutral-700 pt-12 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <NovuShineCard glowColor="lime">
              <span className="font-mono text-xs text-[#ccff00]">
                [01 // SPEED]
              </span>
              <h3 className="text-xl font-bold uppercase mt-2 mb-1">
                ZERO JANK
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                60 frames per second on interactions, immediate page loads, and
                strictly zero bloated runtime dependencies.
              </p>
            </NovuShineCard>

            <NovuShineCard glowColor="cyan">
              <span className="font-mono text-xs text-cyan-400">
                [02 // TYPESAFETY]
              </span>
              <h3 className="text-xl font-bold uppercase mt-2 mb-1">
                STRICT BY DEFAULT
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Clean schemas from the database layer through to client
                components using TypeScript, Prisma, and Zod.
              </p>
            </NovuShineCard>

            <NovuShineCard glowColor="purple">
              <span className="font-mono text-xs text-purple-400">
                [03 // CREATIVITY]
              </span>
              <h3 className="text-xl font-bold uppercase mt-2 mb-1">
                DISTINCT FLAVOR
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Custom WebGL shaders and tactile physics that give digital
                products a memorable identity.
              </p>
            </NovuShineCard>
          </div>
        </section>

        {/* BRUTALIST CONTACT + EMAILJS FORM */}
        <ContactSection
          emailAddress={emailAddress}
          copiedEmail={copiedEmail}
          onCopyEmail={handleCopyEmail}
          headline={site.contact.headline}
          subtext={site.contact.subtext}
          githubUrl={site.socials.githubUrl}
          githubHandle={site.socials.githubHandle}
          linkedinUrl={site.socials.linkedinUrl}
          showGithub={site.socials.showGithub}
          showLinkedin={site.socials.showLinkedin}
        />

        <footer className="border-t border-neutral-800 pt-6 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-neutral-500">
          <div>{site.sections.footerEdition}</div>
          <div>{site.sections.footerStackNote}</div>
        </footer>
      </main>

      {/* PROJECT QUICK PREVIEW MODAL */}
      <AnimatePresence>
        {selectedProject && (
          <div
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedProject.title}
              data-no-cursor-glow="true"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto border-2 border-neutral-700 bg-neutral-950 p-6 sm:p-8 space-y-6 text-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-neutral-800 pb-4">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-black uppercase">
                    {selectedProject.title}
                  </h3>
                  <p className="text-xs font-mono text-[#ccff00] mt-1">
                    {selectedProject.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 font-mono text-xs text-white shrink-0"
                >
                  [CLOSE]
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-neutral-400 uppercase">
                  [OVERVIEW]
                </div>
                <p className="text-sm text-neutral-300 leading-relaxed font-light">
                  {selectedProject.details.description}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-neutral-400 uppercase">
                  [FEATURES]
                </div>
                <ul className="space-y-1.5 text-neutral-300 font-mono text-xs">
                  {selectedProject.details.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#ccff00]">/</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-neutral-400 uppercase">
                  [STACK]
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.details.technologies.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 border border-neutral-800 bg-neutral-900 font-mono text-xs text-neutral-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.details.images.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-neutral-400 uppercase">
                    [SCREENSHOTS]
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedProject.details.images
                      .slice(0, 4)
                      .map((img, i) => (
                        <div
                          key={i}
                          className="relative h-44 border border-neutral-800 bg-black"
                        >
                          <Image
                            src={img}
                            alt={`${selectedProject.title} screenshot ${i + 1}`}
                            fill
                            sizes="(max-width: 640px) 100vw, 50vw"
                            className="object-cover"
                          />
                        </div>
                      ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-neutral-800 flex flex-wrap justify-end gap-3 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 bg-neutral-900 border border-neutral-700 text-white hover:border-white transition-colors"
                >
                  CLOSE
                </button>
                <Link
                  href={`/project/${selectedProject.id}`}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center gap-1.5"
                >
                  <span>FULL CASE STUDY</span>
                  <IconArrowRight className="w-3.5 h-3.5" />
                </Link>
                {selectedProject.link && (
                  <a
                    href={selectedProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#ccff00] text-black font-bold flex items-center gap-1.5 hover:bg-white transition-colors"
                  >
                    <span>OPEN DEMO</span>
                    <IconArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
