"use client";

import React, { useState } from "react";
import type { ExperienceItem, GlowColor } from "@/lib/schemas";

interface ExperienceManagerProps {
  experience: ExperienceItem[];
  onChange: (next: ExperienceItem[]) => void;
}

const GLOW_COLORS: GlowColor[] = ["lime", "cyan", "purple", "amber", "rose"];

export function ExperienceManager({
  experience,
  onChange,
}: ExperienceManagerProps) {
  const [newHighlight, setNewHighlight] = useState<Record<number, string>>({});
  const [newStack, setNewStack] = useState<Record<number, string>>({});

  const updateItem = (idx: number, patch: Partial<ExperienceItem>) => {
    onChange(
      experience.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleAdd = () => {
    const nextCode = String(experience.length + 1).padStart(2, "0");
    onChange([
      {
        code: nextCode,
        period: "2026 — PRESENT",
        role: "Senior Full Stack Engineer",
        company: "Company Name",
        location: "Remote",
        glowColor: "lime",
        summary: "Summary of role, architecture ownership, and impact.",
        highlights: ["Delivered key engineering milestone"],
        stack: ["Next.js", "TypeScript"],
      },
      ...experience,
    ]);
  };

  const handleMove = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= experience.length) return;
    const next = [...experience];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border border-neutral-800 bg-neutral-950 p-4">
        <div>
          <div className="font-mono text-xs text-[#ccff00] uppercase">
            [EXPERIENCE TIMELINE // {experience.length} ENTRIES]
          </div>
          <div className="font-mono text-[11px] text-neutral-500 mt-0.5">
            Renders in the Experience &amp; Stack cards on the homepage.
          </div>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase hover:bg-white transition-colors"
        >
          + ADD ROLE
        </button>
      </div>

      <div className="space-y-6">
        {experience.map((exp, idx) => (
          <div
            key={`${idx}-${exp.code}`}
            className="border border-neutral-800 bg-neutral-950 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
              <div className="font-mono text-xs text-[#ccff00]">
                [{exp.code}] {exp.role} @ {exp.company}
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="px-2 py-1 border border-neutral-800 text-neutral-300 disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === experience.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="px-2 py-1 border border-neutral-800 text-neutral-300 disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(experience.filter((_, i) => i !== idx))
                  }
                  className="px-2.5 py-1 border border-neutral-800 text-rose-400 hover:border-rose-400"
                >
                  REMOVE
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  Code
                </label>
                <input
                  type="text"
                  value={exp.code}
                  onChange={(e) => updateItem(idx, { code: e.target.value })}
                  className="w-full bg-black border border-neutral-800 px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  Period
                </label>
                <input
                  type="text"
                  value={exp.period}
                  onChange={(e) => updateItem(idx, { period: e.target.value })}
                  className="w-full bg-black border border-neutral-800 px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  Role Title
                </label>
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => updateItem(idx, { role: e.target.value })}
                  className="w-full bg-black border border-neutral-800 px-3 py-2 text-xs text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  Company
                </label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => updateItem(idx, { company: e.target.value })}
                  className="w-full bg-black border border-neutral-800 px-3 py-2 text-xs text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] uppercase text-neutral-400">
                    Location
                  </label>
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) =>
                      updateItem(idx, { location: e.target.value })
                    }
                    className="w-full bg-black border border-neutral-800 px-2.5 py-2 text-xs text-white outline-none focus:border-[#ccff00]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] uppercase text-neutral-400">
                    Glow
                  </label>
                  <select
                    value={exp.glowColor}
                    onChange={(e) =>
                      updateItem(idx, {
                        glowColor: e.target.value as GlowColor,
                      })
                    }
                    className="w-full bg-black border border-neutral-800 px-2 py-2 text-xs font-mono text-[#ccff00] outline-none"
                  >
                    {GLOW_COLORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[10px] uppercase text-neutral-400">
                Summary
              </label>
              <textarea
                rows={2}
                value={exp.summary}
                onChange={(e) => updateItem(idx, { summary: e.target.value })}
                className="w-full bg-black border border-neutral-800 px-3 py-2 text-sm text-white outline-none focus:border-[#ccff00]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* HIGHLIGHTS */}
              <div className="space-y-2 border border-neutral-800 bg-black p-3">
                <div className="font-mono text-[11px] text-neutral-400 uppercase">
                  Highlights ({exp.highlights.length})
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHighlight[idx] ?? ""}
                    onChange={(e) =>
                      setNewHighlight((prev) => ({
                        ...prev,
                        [idx]: e.target.value,
                      }))
                    }
                    placeholder="Add highlight..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = (newHighlight[idx] ?? "").trim();
                      if (!val) return;
                      updateItem(idx, { highlights: [...exp.highlights, val] });
                      setNewHighlight((prev) => ({ ...prev, [idx]: "" }));
                    }}
                    className="px-3 py-1.5 bg-[#ccff00] text-black font-mono text-xs font-bold"
                  >
                    ADD
                  </button>
                </div>

                <div className="space-y-1.5">
                  {exp.highlights.map((h, hIdx) => (
                    <div key={hIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={h}
                        onChange={(e) =>
                          updateItem(idx, {
                            highlights: exp.highlights.map((item, i) =>
                              i === hIdx ? e.target.value : item
                            ),
                          })
                        }
                        className="flex-1 bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 text-xs text-neutral-200 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(idx, {
                            highlights: exp.highlights.filter(
                              (_, i) => i !== hIdx
                            ),
                          })
                        }
                        className="font-mono text-[10px] text-rose-400 px-1.5"
                      >
                        DEL
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* STACK TAGS */}
              <div className="space-y-2 border border-neutral-800 bg-black p-3">
                <div className="font-mono text-[11px] text-neutral-400 uppercase">
                  Stack Tags ({exp.stack.length})
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newStack[idx] ?? ""}
                    onChange={(e) =>
                      setNewStack((prev) => ({
                        ...prev,
                        [idx]: e.target.value,
                      }))
                    }
                    placeholder="Add tech tag..."
                    className="flex-1 bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = (newStack[idx] ?? "").trim();
                      if (!val) return;
                      updateItem(idx, { stack: [...exp.stack, val] });
                      setNewStack((prev) => ({ ...prev, [idx]: "" }));
                    }}
                    className="px-3 py-1.5 bg-cyan-400 text-black font-mono text-xs font-bold"
                  >
                    ADD
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {exp.stack.map((tech, tIdx) => (
                    <span
                      key={`${tech}-${tIdx}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-neutral-800 bg-neutral-950 font-mono text-xs text-neutral-200"
                    >
                      <span>{tech}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(idx, {
                            stack: exp.stack.filter((_, i) => i !== tIdx),
                          })
                        }
                        className="text-rose-400"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
