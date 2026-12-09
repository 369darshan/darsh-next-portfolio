"use client";

import React, { useState } from "react";
import type { SiteConfig } from "@/lib/schemas";

interface SeoSocialsManagerProps {
  site: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

export function SeoSocialsManager({ site, onChange }: SeoSocialsManagerProps) {
  const [newKeyword, setNewKeyword] = useState("");

  const updateSocials = (patch: Partial<SiteConfig["socials"]>) => {
    onChange({ ...site, socials: { ...site.socials, ...patch } });
  };

  const updateSeo = (patch: Partial<SiteConfig["seo"]>) => {
    onChange({ ...site, seo: { ...site.seo, ...patch } });
  };

  return (
    <div className="space-y-6">
      {/* SERP PREVIEW */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
        <div className="font-mono text-xs text-[#ccff00] uppercase border-b border-neutral-800 pb-2">
          [SEARCH RESULT &amp; JSON-LD PREVIEW]
        </div>
        <div className="border border-neutral-800 bg-black p-4 space-y-1">
          <div className="text-xs font-mono text-neutral-500">
            {site.seo.siteUrl}
          </div>
          <div className="text-lg font-medium text-blue-400">
            {site.seo.title}
          </div>
          <div className="text-xs text-neutral-400 leading-relaxed">
            {site.seo.description}
          </div>
        </div>
      </div>

      {/* SOCIAL LINKS */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
          <div>
            <div className="font-mono text-xs text-white uppercase">
              [SOCIAL PROFILES (NAVBAR, CONTACT &amp; JSON-LD)]
            </div>
            <div className="font-mono text-[11px] text-neutral-500 mt-0.5">
              VISIBLE:{" "}
              {Number(site.socials.showGithub) +
                Number(site.socials.showLinkedin)}{" "}
              / 2 · Hiding removes links from UI, meta tags, and JSON-LD
              sameAs.
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <button
              type="button"
              disabled={site.socials.showGithub && site.socials.showLinkedin}
              onClick={() =>
                updateSocials({ showGithub: true, showLinkedin: true })
              }
              className="px-3 py-1 border border-neutral-700 bg-neutral-900 text-[#ccff00] hover:border-[#ccff00] disabled:opacity-40 uppercase"
            >
              SHOW ALL
            </button>
            <button
              type="button"
              disabled={!site.socials.showGithub && !site.socials.showLinkedin}
              onClick={() =>
                updateSocials({ showGithub: false, showLinkedin: false })
              }
              className="px-3 py-1 border border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-white disabled:opacity-40 uppercase"
            >
              HIDE ALL
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* GITHUB CARD */}
          <div
            className={`border p-4 space-y-3 transition-colors ${
              site.socials.showGithub
                ? "border-neutral-800 bg-black"
                : "border-neutral-800/60 bg-black/50 opacity-75"
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-white font-bold uppercase">GITHUB</span>
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase border ${
                    site.socials.showGithub
                      ? "border-[#ccff00]/40 bg-[#ccff00]/10 text-[#ccff00]"
                      : "border-neutral-700 bg-neutral-900 text-neutral-400"
                  }`}
                >
                  {site.socials.showGithub ? "VISIBLE" : "HIDDEN"}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={site.socials.showGithub}
                aria-label="Toggle GitHub visibility"
                onClick={() =>
                  updateSocials({ showGithub: !site.socials.showGithub })
                }
                className={`px-3 py-1 font-mono text-[11px] font-bold uppercase border transition-colors ${
                  site.socials.showGithub
                    ? "bg-[#ccff00] text-black border-[#ccff00] hover:bg-white"
                    : "bg-neutral-900 text-neutral-300 border-neutral-700 hover:border-white"
                }`}
              >
                {site.socials.showGithub ? "HIDE" : "SHOW"}
              </button>
            </div>

            {!site.socials.showGithub && (
              <div className="font-mono text-[10px] text-amber-300/90 uppercase">
                HIDDEN ON SITE &amp; JSON-LD — SAVED VALUES KEPT
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-neutral-400">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={site.socials.githubUrl}
                  placeholder="https://github.com/username"
                  onChange={(e) => updateSocials({ githubUrl: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-neutral-400">
                  GitHub Handle
                </label>
                <input
                  type="text"
                  value={site.socials.githubHandle}
                  placeholder="username"
                  onChange={(e) =>
                    updateSocials({ githubHandle: e.target.value })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
                />
              </div>
            </div>
          </div>

          {/* LINKEDIN CARD */}
          <div
            className={`border p-4 space-y-3 transition-colors ${
              site.socials.showLinkedin
                ? "border-neutral-800 bg-black"
                : "border-neutral-800/60 bg-black/50 opacity-75"
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-white font-bold uppercase">LINKEDIN</span>
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase border ${
                    site.socials.showLinkedin
                      ? "border-[#ccff00]/40 bg-[#ccff00]/10 text-[#ccff00]"
                      : "border-neutral-700 bg-neutral-900 text-neutral-400"
                  }`}
                >
                  {site.socials.showLinkedin ? "VISIBLE" : "HIDDEN"}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={site.socials.showLinkedin}
                aria-label="Toggle LinkedIn visibility"
                onClick={() =>
                  updateSocials({ showLinkedin: !site.socials.showLinkedin })
                }
                className={`px-3 py-1 font-mono text-[11px] font-bold uppercase border transition-colors ${
                  site.socials.showLinkedin
                    ? "bg-[#ccff00] text-black border-[#ccff00] hover:bg-white"
                    : "bg-neutral-900 text-neutral-300 border-neutral-700 hover:border-white"
                }`}
              >
                {site.socials.showLinkedin ? "HIDE" : "SHOW"}
              </button>
            </div>

            {!site.socials.showLinkedin && (
              <div className="font-mono text-[10px] text-amber-300/90 uppercase">
                HIDDEN ON SITE &amp; JSON-LD — SAVED VALUES KEPT
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase text-neutral-400">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={site.socials.linkedinUrl}
                placeholder="https://linkedin.com/in/username"
                onChange={(e) => updateSocials({ linkedinUrl: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SEO & OPENGRAPH */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="font-mono text-xs text-white uppercase border-b border-neutral-800 pb-3">
          [SEO METADATA &amp; SCHEMA.ORG PERSON]
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Canonical Site URL
            </label>
            <input
              type="url"
              value={site.seo.siteUrl}
              onChange={(e) => updateSeo({ siteUrl: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Person Name (JSON-LD)
            </label>
            <input
              type="text"
              value={site.seo.personName}
              onChange={(e) => updateSeo({ personName: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Job Title (JSON-LD)
            </label>
            <input
              type="text"
              value={site.seo.jobTitle}
              onChange={(e) => updateSeo({ jobTitle: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[11px] uppercase text-neutral-400">
            Page Title
          </label>
          <input
            type="text"
            value={site.seo.title}
            onChange={(e) => updateSeo({ title: e.target.value })}
            className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[11px] uppercase text-neutral-400">
            Meta Description
          </label>
          <textarea
            rows={2}
            value={site.seo.description}
            onChange={(e) => updateSeo({ description: e.target.value })}
            className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              OpenGraph Title
            </label>
            <input
              type="text"
              value={site.seo.ogTitle}
              onChange={(e) => updateSeo({ ogTitle: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Twitter Title
            </label>
            <input
              type="text"
              value={site.seo.twitterTitle}
              onChange={(e) => updateSeo({ twitterTitle: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              OpenGraph Description
            </label>
            <textarea
              rows={2}
              value={site.seo.ogDescription}
              onChange={(e) => updateSeo({ ogDescription: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase text-neutral-400">
              Twitter Description
            </label>
            <textarea
              rows={2}
              value={site.seo.twitterDescription}
              onChange={(e) => updateSeo({ twitterDescription: e.target.value })}
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* KEYWORDS */}
        <div className="space-y-2 border border-neutral-800 bg-black p-4">
          <div className="font-mono text-xs text-neutral-300 uppercase">
            SEO Keywords ({site.seo.keywords.length})
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newKeyword.trim()) {
                  e.preventDefault();
                  updateSeo({
                    keywords: [...site.seo.keywords, newKeyword.trim()],
                  });
                  setNewKeyword("");
                }
              }}
              placeholder="Add keyword..."
              className="flex-1 bg-neutral-950 border border-neutral-800 px-3 py-1.5 text-xs text-white outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!newKeyword.trim()) return;
                updateSeo({
                  keywords: [...site.seo.keywords, newKeyword.trim()],
                });
                setNewKeyword("");
              }}
              className="px-4 py-1.5 bg-[#ccff00] text-black font-mono text-xs font-bold"
            >
              ADD
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {site.seo.keywords.map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-neutral-800 bg-neutral-950 font-mono text-xs text-neutral-200"
              >
                <span>{kw}</span>
                <button
                  type="button"
                  disabled={site.seo.keywords.length <= 1}
                  onClick={() =>
                    updateSeo({
                      keywords: site.seo.keywords.filter((_, i) => i !== idx),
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
    </div>
  );
}
