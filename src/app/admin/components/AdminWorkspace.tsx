"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ContentBundle } from "@/lib/schemas";
import type { ContentSection } from "@/lib/content";
import { IconArrowUpRight } from "@/app/components/Icons";
import { ProjectsManager, type MediaAsset } from "./ProjectsManager";
import { SiteInfoManager } from "./SiteInfoManager";
import { ExperienceManager } from "./ExperienceManager";
import { SkillsManager } from "./SkillsManager";
import { SeoSocialsManager } from "./SeoSocialsManager";
import { BackupGitManager, type GitStatusPayload } from "./BackupGitManager";

type AdminTab =
  | "projects"
  | "site"
  | "experience"
  | "skills"
  | "seo"
  | "backup";

interface AdminWorkspaceProps {
  initialBundle: ContentBundle;
}

export function AdminWorkspace({ initialBundle }: AdminWorkspaceProps) {
  const [savedBundle, setSavedBundle] = useState<ContentBundle>(initialBundle);
  const [draftBundle, setDraftBundle] = useState<ContentBundle>(initialBundle);
  const [activeTab, setActiveTab] = useState<AdminTab>("projects");
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "ok" | "err";
    message: string;
  } | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [mediaFolders, setMediaFolders] = useState<string[]>([]);
  const [gitStatus, setGitStatus] = useState<GitStatusPayload | null>(null);

  const notify = useCallback((type: "ok" | "err", message: string) => {
    setNotice({ type, message });
  }, []);

  const refreshMedia = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (!res.ok) return;
      const body = await res.json();
      setMediaAssets(body.files ?? []);
      setMediaFolders(body.folders ?? []);
    } catch {
      // Ignore transient dev refresh errors
    }
  }, []);

  const refreshGit = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/git-status", { cache: "no-store" });
      if (!res.ok) return;
      const body: GitStatusPayload = await res.json();
      setGitStatus(body);
    } catch {
      // Ignore transient dev refresh errors
    }
  }, []);

  useEffect(() => {
    void refreshMedia();
    void refreshGit();
  }, [refreshMedia, refreshGit]);

  const dirtySections = useMemo(() => {
    return {
      projects:
        JSON.stringify(draftBundle.projects) !==
        JSON.stringify(savedBundle.projects),
      site:
        JSON.stringify(draftBundle.site) !== JSON.stringify(savedBundle.site),
      experience:
        JSON.stringify(draftBundle.experience) !==
        JSON.stringify(savedBundle.experience),
      skills:
        JSON.stringify(draftBundle.skills) !==
        JSON.stringify(savedBundle.skills),
    };
  }, [draftBundle, savedBundle]);

  const hasUnsavedChanges =
    dirtySections.projects ||
    dirtySections.site ||
    dirtySections.experience ||
    dirtySections.skills;

  const saveSection = async (section: ContentSection) => {
    setIsSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data: draftBundle[section] }),
      });
      const body = await res.json();
      if (!res.ok) {
        const issueMsg = Array.isArray(body.issues) && body.issues[0]
          ? `${body.issues[0].path?.join(".") || "field"}: ${
              body.issues[0].message
            }`
          : body.error || "Failed to save";
        throw new Error(issueMsg);
      }

      setSavedBundle((prev) => ({ ...prev, [section]: body.data }));
      setDraftBundle((prev) => ({ ...prev, [section]: body.data }));
      notify("ok", `Saved src/data/${section}.json atomically.`);
      await refreshGit();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const saveAllBundle = async (bundleToSave: ContentBundle = draftBundle) => {
    setIsSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundle: bundleToSave }),
      });
      const body = await res.json();
      if (!res.ok) {
        const issueMsg = Array.isArray(body.issues) && body.issues[0]
          ? `${body.issues[0].path?.join(".") || "field"}: ${
              body.issues[0].message
            }`
          : body.error || "Failed to save bundle";
        throw new Error(issueMsg);
      }

      setSavedBundle(body.bundle);
      setDraftBundle(body.bundle);
      notify("ok", "Saved all JSON files atomically to src/data/.");
      await refreshGit();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const currentSaveTarget: ContentSection | null =
    activeTab === "projects"
      ? "projects"
      : activeTab === "site" || activeTab === "seo"
      ? "site"
      : activeTab === "experience"
      ? "experience"
      : activeTab === "skills"
      ? "skills"
      : null;

  const navItems: {
    id: AdminTab;
    code: string;
    label: string;
    badge: string;
    dirty: boolean;
  }[] = [
    {
      id: "projects",
      code: "01",
      label: "Selected Works",
      badge: String(draftBundle.projects.length).padStart(2, "0"),
      dirty: dirtySections.projects,
    },
    {
      id: "site",
      code: "02",
      label: "Site & Hero",
      badge: "INFO",
      dirty: dirtySections.site,
    },
    {
      id: "experience",
      code: "03",
      label: "Experience",
      badge: String(draftBundle.experience.length).padStart(2, "0"),
      dirty: dirtySections.experience,
    },
    {
      id: "skills",
      code: "04",
      label: "Skills Matrix",
      badge: String(draftBundle.skills.length).padStart(2, "0"),
      dirty: dirtySections.skills,
    },
    {
      id: "seo",
      code: "05",
      label: "SEO & Socials",
      badge: "META",
      dirty: dirtySections.site,
    },
    {
      id: "backup",
      code: "06",
      label: "Backup & Git",
      badge: String(gitStatus?.changes.length ?? 0),
      dirty: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f0] font-sans selection:bg-[#ccff00] selection:text-black">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-neutral-800 bg-[#09090b]/95 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ccff00] shadow-[0_0_10px_#ccff00]" />
            <span className="font-mono text-sm font-black uppercase tracking-widest text-white">
              DARSH.DEV // LOCAL CMS
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 border border-[#ccff00]/40 bg-[#ccff00]/10 font-mono text-[10px] text-[#ccff00] uppercase">
              DEV-ONLY SANDBOX
            </span>
            {hasUnsavedChanges && (
              <span className="px-2 py-0.5 border border-amber-500/40 bg-amber-500/10 font-mono text-[10px] text-amber-300 uppercase">
                UNSAVED EDITS
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <Link
              href="/"
              target="_blank"
              className="px-3 py-2 border border-neutral-700 bg-neutral-900 hover:border-white text-white flex items-center gap-1"
            >
              <span>OPEN LIVE SITE</span>
              <IconArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={() => {
                  setDraftBundle(savedBundle);
                  notify("ok", "Discarded unsaved edits.");
                }}
                className="px-3 py-2 border border-neutral-800 bg-black text-neutral-400 hover:text-white"
              >
                DISCARD
              </button>
            )}

            {currentSaveTarget && (
              <button
                type="button"
                disabled={isSaving || !dirtySections[currentSaveTarget]}
                onClick={() => void saveSection(currentSaveTarget)}
                className="px-4 py-2 border border-[#ccff00] bg-neutral-900 text-[#ccff00] font-bold uppercase hover:bg-[#ccff00] hover:text-black transition-colors disabled:opacity-40"
              >
                {isSaving ? "SAVING..." : `SAVE ${currentSaveTarget}`}
              </button>
            )}

            <button
              type="button"
              disabled={isSaving || !hasUnsavedChanges}
              onClick={() => void saveAllBundle(draftBundle)}
              className="px-4 py-2 bg-[#ccff00] text-black font-bold uppercase hover:bg-white transition-colors disabled:opacity-40"
            >
              {isSaving ? "SAVING..." : "SAVE ALL"}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SIDEBAR */}
        <aside className="lg:col-span-3 xl:col-span-2 border border-neutral-800 bg-neutral-950 p-3 space-y-1.5 lg:sticky lg:top-20">
          <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 px-2 py-1">
            [CMS MODULES]
          </div>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3 py-2.5 flex items-center justify-between border font-mono text-xs uppercase transition-colors ${
                  isActive
                    ? "border-[#ccff00] bg-[#ccff00] text-black font-bold"
                    : "border-neutral-800/70 bg-black text-neutral-300 hover:border-neutral-600"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span className={isActive ? "text-black/70" : "text-neutral-500"}>
                    [{item.code}]
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {item.dirty && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isActive ? "bg-black" : "bg-amber-400"
                      }`}
                    />
                  )}
                  <span
                    className={`text-[10px] ${
                      isActive ? "text-black/80" : "text-neutral-500"
                    }`}
                  >
                    {item.badge}
                  </span>
                </span>
              </button>
            );
          })}
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-5">
          {notice && (
            <div
              role={notice.type === "err" ? "alert" : "status"}
              className={`p-3 border font-mono text-xs flex items-center justify-between gap-4 ${
                notice.type === "ok"
                  ? "border-[#ccff00]/40 bg-[#ccff00]/10 text-[#ccff00]"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
            >
              <span>
                {notice.type === "ok" ? "[OK]" : "[ERR]"} {notice.message}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-neutral-400 hover:text-white"
              >
                [DISMISS]
              </button>
            </div>
          )}

          {activeTab === "projects" && (
            <ProjectsManager
              projects={draftBundle.projects}
              onChange={(updater) =>
                setDraftBundle((prev) => ({
                  ...prev,
                  projects:
                    typeof updater === "function"
                      ? updater(prev.projects)
                      : updater,
                }))
              }
              onNotify={notify}
              mediaAssets={mediaAssets}
              mediaFolders={mediaFolders}
              onRefreshMedia={refreshMedia}
            />
          )}

          {activeTab === "site" && (
            <SiteInfoManager
              site={draftBundle.site}
              onChange={(nextSite) =>
                setDraftBundle((prev) => ({ ...prev, site: nextSite }))
              }
            />
          )}

          {activeTab === "experience" && (
            <ExperienceManager
              experience={draftBundle.experience}
              onChange={(nextExp) =>
                setDraftBundle((prev) => ({ ...prev, experience: nextExp }))
              }
            />
          )}

          {activeTab === "skills" && (
            <SkillsManager
              skills={draftBundle.skills}
              onChange={(nextSkills) =>
                setDraftBundle((prev) => ({ ...prev, skills: nextSkills }))
              }
            />
          )}

          {activeTab === "seo" && (
            <SeoSocialsManager
              site={draftBundle.site}
              onChange={(nextSite) =>
                setDraftBundle((prev) => ({ ...prev, site: nextSite }))
              }
            />
          )}

          {activeTab === "backup" && (
            <BackupGitManager
              bundle={draftBundle}
              gitStatus={gitStatus}
              onRefreshGit={refreshGit}
              onImportBundle={async (imported) => {
                await saveAllBundle(imported);
              }}
              onNotify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
