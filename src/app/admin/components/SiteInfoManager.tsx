"use client";

import React, { useState } from "react";
import type { SiteConfig } from "@/lib/schemas";

interface SiteInfoManagerProps {
  site: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

export function SiteInfoManager({ site, onChange }: SiteInfoManagerProps) {
  const [newTickerItem, setNewTickerItem] = useState("");

  const updateHero = (patch: Partial<SiteConfig["hero"]>) => {
    onChange({ ...site, hero: { ...site.hero, ...patch } });
  };

  const updateTerminal = (patch: Partial<SiteConfig["terminal"]>) => {
    onChange({ ...site, terminal: { ...site.terminal, ...patch } });
  };

  const updateSections = (patch: Partial<SiteConfig["sections"]>) => {
    onChange({ ...site, sections: { ...site.sections, ...patch } });
  };

  const updateContact = (patch: Partial<SiteConfig["contact"]>) => {
    onChange({ ...site, contact: { ...site.contact, ...patch } });
  };

  return (
    <div className="space-y-6">
      {/* INLINE HERO & TERMINAL PREVIEW */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="font-mono text-xs text-[#ccff00] uppercase border-b border-neutral-800 pb-3">
          [LIVE PREVIEW // HERO &amp; TERMINAL WIDGET]
        </div>

        <div className="border border-neutral-800 bg-black p-4 space-y-3">
          <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-neutral-400 border-b border-neutral-800 pb-2">
            <span>{site.hero.indexCode}</span>
            <span className="text-[#ccff00]">
              {site.hero.availabilityStatus}
            </span>
            <span>{site.hero.locationLabel}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
            {site.hero.headlinePrefix}{" "}
            <span className="text-[#ccff00] italic">
              {site.hero.headlineAccent}
            </span>{" "}
            {site.hero.headlineSuffix}
          </div>
          <p className="text-xs text-neutral-400">{site.hero.bio}</p>

          <div className="mt-3 border border-white/10 rounded-lg bg-[#0c0d14] p-3 font-mono text-xs space-y-2">
            <div className="flex justify-between text-[11px] text-neutral-400 border-b border-white/10 pb-2">
              <span>{site.terminal.workspacePrompt}</span>
              <span className="text-[#ccff00]">
                {site.terminal.runtimeBadge}
              </span>
            </div>
            <div className="text-neutral-400">{site.terminal.coreStackText}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {site.terminal.metrics.map((m, idx) => (
                <div
                  key={`${m.label}-${idx}`}
                  className="p-2 border border-white/10 bg-white/[0.03]"
                >
                  <div className="text-[10px] text-neutral-400 uppercase">
                    {m.label}
                  </div>
                  <div className="text-sm font-bold text-white">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* HERO & STATUS */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="font-mono text-xs text-white uppercase border-b border-neutral-800 pb-3">
          [HERO HEADER &amp; AVAILABILITY]
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Index Code
            </label>
            <input
              type="text"
              value={site.hero.indexCode}
              onChange={(e) => updateHero({ indexCode: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Availability Status
            </label>
            <input
              type="text"
              value={site.hero.availabilityStatus}
              onChange={(e) =>
                updateHero({ availabilityStatus: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-[#ccff00]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Location Label
            </label>
            <input
              type="text"
              value={site.hero.locationLabel}
              onChange={(e) => updateHero({ locationLabel: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Headline Prefix
            </label>
            <input
              type="text"
              value={site.hero.headlinePrefix}
              onChange={(e) => updateHero({ headlinePrefix: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Headline Accent (Lime Italic)
            </label>
            <input
              type="text"
              value={site.hero.headlineAccent}
              onChange={(e) => updateHero({ headlineAccent: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-[#ccff00]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Headline Suffix
            </label>
            <input
              type="text"
              value={site.hero.headlineSuffix}
              onChange={(e) => updateHero({ headlineSuffix: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Hero Bio Paragraph
            </label>
            <textarea
              rows={2}
              value={site.hero.bio}
              onChange={(e) => updateHero({ bio: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Direct Contact Email
            </label>
            <input
              type="email"
              value={site.hero.email}
              onChange={(e) => updateHero({ email: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
            />
          </div>
        </div>
      </div>

      {/* RUNNING TICKER */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="font-mono text-xs text-white uppercase border-b border-neutral-800 pb-3">
          [RUNNING MARQUEE TICKER // {site.ticker.length}]
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newTickerItem}
            onChange={(e) => setNewTickerItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newTickerItem.trim()) {
                e.preventDefault();
                onChange({
                  ...site,
                  ticker: [...site.ticker, newTickerItem.trim()],
                });
                setNewTickerItem("");
              }
            }}
            placeholder="Add ticker segment..."
            className="flex-1 bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
          />
          <button
            type="button"
            onClick={() => {
              if (!newTickerItem.trim()) return;
              onChange({
                ...site,
                ticker: [...site.ticker, newTickerItem.trim()],
              });
              setNewTickerItem("");
            }}
            className="px-4 py-2 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase"
          >
            ADD
          </button>
        </div>

        <div className="space-y-2">
          {site.ticker.map((entry, idx) => (
            <div
              key={`${idx}-${entry.slice(0, 12)}`}
              className="flex items-center gap-2 border border-neutral-800 bg-black p-2"
            >
              <span className="font-mono text-[10px] text-neutral-500 px-1">
                [{String(idx + 1).padStart(2, "0")}]
              </span>
              <input
                type="text"
                value={entry}
                onChange={(e) =>
                  onChange({
                    ...site,
                    ticker: site.ticker.map((t, i) =>
                      i === idx ? e.target.value : t
                    ),
                  })
                }
                className="flex-1 bg-transparent font-mono text-xs text-white outline-none"
              />
              <button
                type="button"
                disabled={site.ticker.length <= 1}
                onClick={() =>
                  onChange({
                    ...site,
                    ticker: site.ticker.filter((_, i) => i !== idx),
                  })
                }
                className="font-mono text-[10px] text-rose-400 hover:text-rose-300 disabled:opacity-30 px-2"
              >
                DEL
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* TERMINAL WIDGET METRICS */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <span className="font-mono text-xs text-white uppercase">
            [TERMINAL WIDGET &amp; METRICS]
          </span>
          <button
            type="button"
            disabled={site.terminal.metrics.length >= 8}
            onClick={() =>
              updateTerminal({
                metrics: [
                  ...site.terminal.metrics,
                  { label: "New Metric", value: "Value" },
                ],
              })
            }
            className="px-3 py-1 border border-neutral-700 bg-neutral-900 font-mono text-xs text-[#ccff00] disabled:opacity-40"
          >
            + METRIC
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Workspace Prompt
            </label>
            <input
              type="text"
              value={site.terminal.workspacePrompt}
              onChange={(e) =>
                updateTerminal({ workspacePrompt: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Runtime Badge
            </label>
            <input
              type="text"
              value={site.terminal.runtimeBadge}
              onChange={(e) =>
                updateTerminal({ runtimeBadge: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[11px] uppercase text-neutral-400">
            Core Stack Command Output
          </label>
          <input
            type="text"
            value={site.terminal.coreStackText}
            onChange={(e) => updateTerminal({ coreStackText: e.target.value })}
            className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {site.terminal.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="border border-neutral-800 bg-black p-3 space-y-2"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-neutral-500">
                <span>METRIC #{idx + 1}</span>
                <button
                  type="button"
                  disabled={site.terminal.metrics.length <= 1}
                  onClick={() =>
                    updateTerminal({
                      metrics: site.terminal.metrics.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="text-rose-400 disabled:opacity-30"
                >
                  DEL
                </button>
              </div>
              <input
                type="text"
                value={metric.label}
                placeholder="Label"
                onChange={(e) =>
                  updateTerminal({
                    metrics: site.terminal.metrics.map((m, i) =>
                      i === idx ? { ...m, label: e.target.value } : m
                    ),
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 text-xs font-mono text-neutral-300 outline-none"
              />
              <input
                type="text"
                value={metric.value}
                placeholder="Value"
                onChange={(e) =>
                  updateTerminal({
                    metrics: site.terminal.metrics.map((m, i) =>
                      i === idx ? { ...m, value: e.target.value } : m
                    ),
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 text-sm font-bold text-white outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* CONTACT & SECTION LABELS */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="font-mono text-xs text-white uppercase border-b border-neutral-800 pb-3">
          [CONTACT COPY &amp; SECTION LABELS]
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Contact Headline
            </label>
            <input
              type="text"
              value={site.contact.headline}
              onChange={(e) => updateContact({ headline: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Works Year Range Badge
            </label>
            <input
              type="text"
              value={site.sections.worksYearRange}
              onChange={(e) =>
                updateSections({ worksYearRange: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[11px] uppercase text-neutral-400">
            Contact Subtext
          </label>
          <textarea
            rows={2}
            value={site.contact.subtext}
            onChange={(e) => updateContact({ subtext: e.target.value })}
            className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Experience Range Badge
            </label>
            <input
              type="text"
              value={site.sections.experiencePeriodRange}
              onChange={(e) =>
                updateSections({ experiencePeriodRange: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Footer Edition
            </label>
            <input
              type="text"
              value={site.sections.footerEdition}
              onChange={(e) =>
                updateSections({ footerEdition: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Footer Stack Note
            </label>
            <input
              type="text"
              value={site.sections.footerStackNote}
              onChange={(e) =>
                updateSections({ footerStackNote: e.target.value })
              }
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
