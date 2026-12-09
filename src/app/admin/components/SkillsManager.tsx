"use client";

import React, { useState } from "react";
import type { GlowColor, SkillGroupRecord } from "@/lib/schemas";

interface SkillsManagerProps {
  skills: SkillGroupRecord[];
  onChange: (next: SkillGroupRecord[]) => void;
}

const GLOW_COLORS: GlowColor[] = ["lime", "cyan", "purple", "amber", "rose"];

export function SkillsManager({ skills, onChange }: SkillsManagerProps) {
  const [newSkillInput, setNewSkillInput] = useState<Record<number, string>>(
    {}
  );

  const updateGroup = (idx: number, patch: Partial<SkillGroupRecord>) => {
    onChange(skills.map((g, i) => (i === idx ? { ...g, ...patch } : g)));
  };

  const handleAddGroup = () => {
    const num = skills.length + 1;
    let id = `group-${num}`;
    const existing = new Set(skills.map((g) => g.id));
    while (existing.has(id)) {
      id = `${id}-new`;
    }
    onChange([
      ...skills,
      {
        id,
        code: String(num).padStart(2, "0"),
        label: "New Category",
        glowColor: GLOW_COLORS[(num - 1) % GLOW_COLORS.length],
        items: ["Skill Item"],
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border border-neutral-800 bg-neutral-950 p-4">
        <div>
          <div className="font-mono text-xs text-[#ccff00] uppercase">
            [SKILLS MATRIX // {skills.length} CATEGORIES]
          </div>
          <div className="font-mono text-[11px] text-neutral-500 mt-0.5">
            Automatically updates filter tabs and skill cards on the homepage.
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddGroup}
          className="px-4 py-2 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase hover:bg-white transition-colors"
        >
          + ADD CATEGORY
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {skills.map((group, idx) => (
          <div
            key={`${idx}-${group.id}`}
            className="border border-neutral-800 bg-neutral-950 p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <span className="font-mono text-xs text-[#ccff00]">
                [{group.code}] {group.label}
              </span>
              <button
                type="button"
                disabled={skills.length <= 1}
                onClick={() => onChange(skills.filter((_, i) => i !== idx))}
                className="font-mono text-[10px] text-rose-400 disabled:opacity-30"
              >
                REMOVE GROUP
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  ID (Slug)
                </label>
                <input
                  type="text"
                  value={group.id}
                  onChange={(e) =>
                    updateGroup(idx, { id: e.target.value.toLowerCase() })
                  }
                  className="w-full bg-black border border-neutral-800 px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  Code
                </label>
                <input
                  type="text"
                  value={group.code}
                  onChange={(e) => updateGroup(idx, { code: e.target.value })}
                  className="w-full bg-black border border-neutral-800 px-2.5 py-1.5 text-xs font-mono text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-neutral-400">
                  Glow Color
                </label>
                <select
                  value={group.glowColor}
                  onChange={(e) =>
                    updateGroup(idx, {
                      glowColor: e.target.value as GlowColor,
                    })
                  }
                  className="w-full bg-black border border-neutral-800 px-2 py-1.5 text-xs font-mono text-[#ccff00] outline-none"
                >
                  {GLOW_COLORS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[10px] uppercase text-neutral-400">
                Category Label
              </label>
              <input
                type="text"
                value={group.label}
                onChange={(e) => updateGroup(idx, { label: e.target.value })}
                className="w-full bg-black border border-neutral-800 px-3 py-2 text-xs text-white outline-none focus:border-[#ccff00]"
              />
            </div>

            <div className="space-y-2 border border-neutral-800 bg-black p-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkillInput[idx] ?? ""}
                  onChange={(e) =>
                    setNewSkillInput((prev) => ({
                      ...prev,
                      [idx]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const val = (newSkillInput[idx] ?? "").trim();
                      if (!val) return;
                      updateGroup(idx, { items: [...group.items, val] });
                      setNewSkillInput((prev) => ({ ...prev, [idx]: "" }));
                    }
                  }}
                  placeholder="Add skill..."
                  className="flex-1 bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = (newSkillInput[idx] ?? "").trim();
                    if (!val) return;
                    updateGroup(idx, { items: [...group.items, val] });
                    setNewSkillInput((prev) => ({ ...prev, [idx]: "" }));
                  }}
                  className="px-3 py-1.5 bg-[#ccff00] text-black font-mono text-xs font-bold"
                >
                  ADD
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {group.items.map((skill, sIdx) => (
                  <span
                    key={`${skill}-${sIdx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-neutral-800 bg-neutral-950 font-mono text-xs text-neutral-200"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      disabled={group.items.length <= 1}
                      onClick={() =>
                        updateGroup(idx, {
                          items: group.items.filter((_, i) => i !== sIdx),
                        })
                      }
                      className="text-rose-400 disabled:opacity-30"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
