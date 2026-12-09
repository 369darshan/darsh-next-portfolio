"use client";

import React, { useState } from "react";
import { NovuShineCard } from "./NovuShineCard";
import type { ExperienceItem, SkillGroupRecord } from "@/lib/schemas";
import defaultExperienceData from "@/data/experience.json";
import defaultSkillsData from "@/data/skills.json";

const tabShortLabelOverrides: Record<string, string> = {
  frontend: "FRONTEND",
  backend: "BACKEND",
  styling: "STYLING",
  tools: "CLOUD & TOOLS",
  ai: "AI",
};

interface ExperienceSkillsSectionProps {
  experienceTimeline?: ExperienceItem[];
  skillGroups?: SkillGroupRecord[];
  periodRange?: string;
}

export const ExperienceSkillsSection = ({
  experienceTimeline = defaultExperienceData as ExperienceItem[],
  skillGroups = defaultSkillsData as SkillGroupRecord[],
  periodRange = "[TRACK RECORD // 2019–2026]",
}: ExperienceSkillsSectionProps) => {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filterTabs: { id: string; label: string }[] = [
    {
      id: "all",
      label: `ALL [${String(skillGroups.length).padStart(2, "0")}]`,
    },
    ...skillGroups.map((group) => ({
      id: group.id,
      label:
        tabShortLabelOverrides[group.id] ?? group.label.toUpperCase(),
    })),
  ];

  const visibleGroups =
    activeCategory === "all"
      ? skillGroups
      : skillGroups.filter((group) => group.id === activeCategory);

  return (
    <section id="experience" className="scroll-mt-24 space-y-20">
      {/* EXPERIENCE HEADER */}
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-neutral-700 pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#ccff00] block mb-1">
              {periodRange}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              EXPERIENCE &amp; STACK
            </h2>
          </div>
          <span className="font-mono text-xs text-neutral-400">
            FULL STACK PRODUCTION HISTORY
          </span>
        </div>

        {/* EXPERIENCE CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {experienceTimeline.map((exp) => (
            <NovuShineCard
              key={`${exp.code}-${exp.company}`}
              glowColor={exp.glowColor}
              className="flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="font-mono text-xs text-[#ccff00]">
                    {`[${exp.code} // ${exp.period}]`}
                  </span>
                  <span className="px-2.5 py-0.5 border border-white/10 bg-white/5 font-mono text-[11px] uppercase text-neutral-300">
                    {exp.company} · {exp.location}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white">
                    {exp.role}
                  </h3>
                  <p className="text-sm text-neutral-400 mt-2 leading-relaxed font-light">
                    {exp.summary}
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-neutral-300 font-mono">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#ccff00]">▸</span>
                      <span className="font-sans text-sm text-neutral-300 font-light">
                        {h}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2">
                {exp.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 border border-neutral-800 bg-black/50 font-mono text-[11px] text-neutral-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </NovuShineCard>
          ))}
        </div>
      </div>

      {/* SKILLS MATRIX */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
          <div className="font-mono text-xs uppercase tracking-widest text-neutral-400">
            [TECHNICAL MATRIX // FILTERABLE STACK]
          </div>
          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => {
              const isSelected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider border transition-colors ${
                    isSelected
                      ? "bg-[#ccff00] text-black border-[#ccff00] font-bold"
                      : "bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-500 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleGroups.map((group) => (
            <div
              key={group.id}
              className="border border-neutral-800 bg-neutral-950 p-6 space-y-4 hover:border-neutral-600 transition-colors"
            >
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3 font-mono text-xs">
                <span className="text-[#ccff00]">[{group.code}]</span>
                <span className="text-neutral-400 uppercase">{group.label}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 border border-neutral-800 bg-neutral-900 text-xs font-mono text-neutral-200 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
