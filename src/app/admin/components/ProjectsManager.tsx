"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { ProjectRecord } from "@/lib/schemas";
import { IconArrowRight, IconArrowUpRight } from "@/app/components/Icons";

export interface MediaAsset {
  folder: string;
  name: string;
  path: string;
  size: number;
}

interface ProjectsManagerProps {
  projects: ProjectRecord[];
  onChange: (
    updater:
      | ProjectRecord[]
      | ((prev: ProjectRecord[]) => ProjectRecord[])
  ) => void;
  onNotify: (type: "ok" | "err", message: string) => void;
  mediaAssets: MediaAsset[];
  mediaFolders: string[];
  onRefreshMedia: () => Promise<void>;
}

const PRESET_COLORS = [
  "from-amber-300 to-rose-300",
  "from-pink-300 to-blue-300",
  "from-red-300 to-blue-300",
  "from-blue-300 to-violet-300",
  "from-violet-300 to-purple-300",
  "from-purple-300 to-pink-300",
  "from-lime-300 to-emerald-300",
  "from-cyan-300 to-blue-400",
];

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "new-project"
  );
}

export function ProjectsManager({
  projects,
  onChange,
  onNotify,
  mediaAssets,
  mediaFolders,
  onRefreshMedia,
}: ProjectsManagerProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showAssetBrowser, setShowAssetBrowser] = useState(false);
  const [assetFilterFolder, setAssetFilterFolder] = useState<string>("all");
  const [uploadFolderOverride, setUploadFolderOverride] = useState<string>("");
  const [newFeature, setNewFeature] = useState("");
  const [newTech, setNewTech] = useState("");
  const [manualImagePath, setManualImagePath] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const safeIndex = Math.min(selectedIndex, Math.max(0, projects.length - 1));
  const current = projects[safeIndex] ?? null;

  const uniqueFolders = useMemo(() => {
    const set = new Set(mediaFolders);
    if (current?.slug) set.add(current.slug);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [mediaFolders, current?.slug]);

  const updateProjectById = (
    projectId: number,
    updater: (prev: ProjectRecord) => ProjectRecord
  ) => {
    onChange((prevProjects) =>
      prevProjects.map((p) => (p.id === projectId ? updater(p) : p))
    );
  };

  const updateCurrent = (updater: (prev: ProjectRecord) => ProjectRecord) => {
    if (!current) return;
    updateProjectById(current.id, updater);
  };

  const handleAddProject = () => {
    const maxId = projects.reduce((acc, p) => Math.max(acc, p.id), 0);
    const nextId = maxId + 1;
    let candidateSlug = `project-${nextId}`;
    const existingSlugs = new Set(projects.map((p) => p.slug));
    while (existingSlugs.has(candidateSlug)) {
      candidateSlug = `${candidateSlug}-new`;
    }

    const newProject: ProjectRecord = {
      id: nextId,
      slug: candidateSlug,
      status: "draft",
      color: PRESET_COLORS[nextId % PRESET_COLORS.length],
      title: `New Project ${nextId}`,
      category: "Full Stack System",
      year: String(new Date().getFullYear()),
      stack: "Next.js · TypeScript · Tailwind",
      desc: "Concise summary for the Selected Works index and preview card.",
      img: "/projects/Visutation/darsh-visutation.png",
      link: "",
      details: {
        description:
          "Detailed architectural overview for the case study modal and /project/[id] page.",
        features: ["Responsive UI architecture"],
        technologies: ["Next.js", "TypeScript", "TailwindCSS"],
        images: [],
      },
    };

    const next = [newProject, ...projects];
    onChange(next);
    setSelectedIndex(0);
    setUploadFolderOverride("");
    onNotify("ok", `Created draft project #${nextId}. Remember to save changes.`);
  };

  const handleMoveProject = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
    setSelectedIndex(target);
  };

  const handleDeleteProject = (idx: number) => {
    const target = projects[idx];
    if (!target) return;
    if (
      !window.confirm(
        `Remove "${target.title}" from projects.json?\n(Image files in public/projects/ will NOT be deleted from disk.)`
      )
    ) {
      return;
    }
    const next = projects.filter((_, i) => i !== idx);
    onChange(next);
    setSelectedIndex((prev) => Math.max(0, Math.min(prev, next.length - 1)));
    onNotify("ok", `Removed "${target.title}" from JSON list.`);
  };

  const handleToggleStatus = (idx: number) => {
    const next = projects.map((p, i) =>
      i === idx
        ? {
            ...p,
            status: (p.status === "published" ? "draft" : "published") as
              | "published"
              | "draft",
          }
        : p
    );
    onChange(next);
  };

  const uploadFiles = async (files: FileList | File[]) => {
    if (!current) return;
    const fileArr = Array.from(files);
    if (fileArr.length === 0) return;

    const targetProjectId = current.id;
    const targetFolder = (uploadFolderOverride || current.slug).trim();
    if (!targetFolder) {
      onNotify("err", "Set a valid project slug before uploading media.");
      return;
    }

    setIsUploading(true);
    const addedPaths: string[] = [];
    try {
      for (const file of fileArr) {
        const fd = new FormData();
        fd.append("folder", targetFolder);
        fd.append("file", file);

        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: fd,
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.error || `Failed to upload ${file.name}`);
        }
        addedPaths.push(body.asset.path);
      }

      updateProjectById(targetProjectId, (prev) => {
        const mergedImages = [...prev.details.images];
        for (const p of addedPaths) {
          if (!mergedImages.includes(p)) mergedImages.push(p);
        }
        return {
          ...prev,
          img:
            prev.img === "/projects/Visutation/darsh-visutation.png" &&
            prev.details.images.length === 0 &&
            addedPaths[0]
              ? addedPaths[0]
              : prev.img || addedPaths[0],
          details: {
            ...prev.details,
            images: mergedImages,
          },
        };
      });

      await onRefreshMedia();
      onNotify(
        "ok",
        `Uploaded ${addedPaths.length} asset(s) to public/projects/${targetFolder}/`
      );
    } catch (err) {
      onNotify(
        "err",
        err instanceof Error ? err.message : "Media upload failed"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleMoveGalleryImage = (imgIdx: number, delta: -1 | 1) => {
    if (!current) return;
    const target = imgIdx + delta;
    if (target < 0 || target >= current.details.images.length) return;
    updateCurrent((prev) => {
      const imgs = [...prev.details.images];
      const [item] = imgs.splice(imgIdx, 1);
      imgs.splice(target, 0, item);
      return {
        ...prev,
        details: { ...prev.details, images: imgs },
      };
    });
  };

  const handleUnlinkGalleryImage = (imgPath: string) => {
    updateCurrent((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        images: prev.details.images.filter((i) => i !== imgPath),
      },
    }));
  };

  const handleAttachExistingAsset = (assetPath: string) => {
    updateCurrent((prev) => {
      if (prev.details.images.includes(assetPath)) return prev;
      return {
        ...prev,
        details: {
          ...prev.details,
          images: [...prev.details.images, assetPath],
        },
      };
    });
  };

  const filteredAssets =
    assetFilterFolder === "all"
      ? mediaAssets
      : mediaAssets.filter((a) => a.folder === assetFilterFolder);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* LEFT: PROJECT INDEX & ORDERING */}
      <div className="xl:col-span-4 border border-neutral-800 bg-neutral-950 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div>
            <div className="font-mono text-xs text-[#ccff00] uppercase">
              [SELECTED WORKS // {projects.length}]
            </div>
            <div className="text-[11px] font-mono text-neutral-500 mt-0.5">
              Order sets [01]..[{String(projects.length).padStart(2, "0")}]
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddProject}
            className="px-3 py-1.5 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase hover:bg-white transition-colors"
          >
            + NEW
          </button>
        </div>

        <div className="space-y-2 max-h-[72vh] overflow-y-auto pr-1">
          {projects.map((p, idx) => {
            const isSelected = idx === safeIndex;
            const orderLabel = String(idx + 1).padStart(2, "0");
            return (
              <div
                key={p.id}
                className={`border p-3 transition-colors space-y-2 ${
                  isSelected
                    ? "border-[#ccff00] bg-[#ccff00]/[0.06]"
                    : "border-neutral-800 bg-black hover:border-neutral-600"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIndex(idx);
                      setUploadFolderOverride("");
                    }}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="text-neutral-500">[{orderLabel}]</span>
                      <span className="text-neutral-500">#{p.id}</span>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] uppercase border ${
                          p.status === "published"
                            ? "border-[#ccff00]/40 bg-[#ccff00]/10 text-[#ccff00]"
                            : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <div className="font-bold text-sm uppercase text-white truncate mt-1">
                      {p.title}
                    </div>
                    <div className="font-mono text-[11px] text-neutral-400 truncate">
                      {p.category} · {p.year}
                    </div>
                  </button>

                  <div className="flex flex-col gap-1 shrink-0 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => handleMoveProject(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="px-2 py-0.5 border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-white disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveProject(idx, 1)}
                      disabled={idx === projects.length - 1}
                      title="Move down"
                      className="px-2 py-0.5 border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-white disabled:opacity-30"
                    >
                      ↓
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(idx)}
                    className="text-neutral-400 hover:text-[#ccff00] uppercase"
                  >
                    {p.status === "published" ? "Set Draft" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(idx)}
                    className="text-rose-400 hover:text-rose-300 uppercase"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT: EDITOR + INLINE LIVE PREVIEW */}
      <div className="xl:col-span-8 space-y-6">
        {!current ? (
          <div className="border border-neutral-800 bg-neutral-950 p-8 font-mono text-xs text-neutral-400">
            No projects yet. Click &ldquo;+ NEW&rdquo; to create one.
          </div>
        ) : (
          <>
            {/* INLINE LIVE PREVIEW CARD */}
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3 font-mono text-xs">
                <span className="text-[#ccff00]">
                  [LIVE PREVIEW // ROW + STICKY CARD]
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-neutral-500">
                    ROUTE: /project/{current.id}
                  </span>
                  {current.status === "published" && (
                    <Link
                      href={`/project/${current.id}`}
                      target="_blank"
                      className="text-white hover:text-[#ccff00] underline flex items-center gap-1"
                    >
                      <span>View Case Study</span>
                      <IconArrowUpRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-7 border border-neutral-800 bg-black p-4 space-y-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono text-xs text-neutral-500">
                        [{String(safeIndex + 1).padStart(2, "0")}]
                      </span>
                      <span className="text-lg font-bold uppercase text-[#ccff00] truncate">
                        {current.title || "UNTITLED"}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-neutral-400 shrink-0">
                      {current.year}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-neutral-400 pl-8">
                    <span>{current.category}</span>
                    <span className="text-neutral-500">{current.stack}</span>
                  </div>
                  <p className="text-xs text-neutral-400 pt-2 border-t border-neutral-900">
                    {current.desc}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-neutral-800 text-[10px] font-mono uppercase text-white inline-flex items-center gap-1">
                      <span>FULL CASE STUDY</span>
                      <IconArrowRight className="w-3 h-3" />
                    </span>
                    {current.link && (
                      <span className="px-3 py-1 bg-[#ccff00] text-black text-[10px] font-mono font-bold uppercase inline-flex items-center gap-1">
                        <span>LIVE DEMO</span>
                        <IconArrowUpRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5 border border-neutral-800 bg-black p-2">
                  <div className="relative h-36 w-full overflow-hidden bg-neutral-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.img}
                      alt={current.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="font-mono text-[10px] text-neutral-500 truncate pt-1.5 px-1">
                    COVER: {current.img}
                  </div>
                </div>
              </div>
            </div>

            {/* PROJECT CORE FIELDS */}
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                <span className="font-mono text-xs text-white uppercase">
                  [PROJECT METADATA // #{current.id}]
                </span>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrent((prev) => ({
                        ...prev,
                        slug: slugifyTitle(prev.title),
                      }))
                    }
                    className="px-2.5 py-1 border border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-white text-[11px]"
                  >
                    Slug from Title
                  </button>
                  <select
                    value={current.status}
                    onChange={(e) =>
                      updateCurrent((prev) => ({
                        ...prev,
                        status: e.target.value as "published" | "draft",
                      }))
                    }
                    className="bg-black border border-neutral-700 px-2.5 py-1 text-xs text-[#ccff00] uppercase outline-none"
                  >
                    <option value="published">PUBLISHED</option>
                    <option value="draft">DRAFT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase text-neutral-400">
                    Title
                  </label>
                  <input
                    type="text"
                    value={current.title}
                    onChange={(e) =>
                      updateCurrent((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1 space-y-1.5">
                    <label className="block font-mono text-[11px] uppercase text-neutral-400">
                      Numeric ID
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={current.id}
                      onChange={(e) => {
                        const parsed = Number.parseInt(e.target.value, 10);
                        if (!Number.isNaN(parsed) && parsed > 0) {
                          updateCurrent((prev) => ({ ...prev, id: parsed }));
                        }
                      }}
                      className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="block font-mono text-[11px] uppercase text-neutral-400">
                      Slug (Asset Folder)
                    </label>
                    <input
                      type="text"
                      value={current.slug}
                      onChange={(e) =>
                        updateCurrent((prev) => ({
                          ...prev,
                          slug: e.target.value.toLowerCase(),
                        }))
                      }
                      className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase text-neutral-400">
                    Category
                  </label>
                  <input
                    type="text"
                    value={current.category}
                    onChange={(e) =>
                      updateCurrent((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1 space-y-1.5">
                    <label className="block font-mono text-[11px] uppercase text-neutral-400">
                      Year
                    </label>
                    <input
                      type="text"
                      value={current.year}
                      onChange={(e) =>
                        updateCurrent((prev) => ({
                          ...prev,
                          year: e.target.value,
                        }))
                      }
                      className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="block font-mono text-[11px] uppercase text-neutral-400">
                      Live Demo URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={current.link}
                      placeholder="https://..."
                      onChange={(e) =>
                        updateCurrent((prev) => ({
                          ...prev,
                          link: e.target.value,
                        }))
                      }
                      className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase text-neutral-400">
                    Stack Summary Line
                  </label>
                  <input
                    type="text"
                    value={current.stack}
                    onChange={(e) =>
                      updateCurrent((prev) => ({
                        ...prev,
                        stack: e.target.value,
                      }))
                    }
                    className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase text-neutral-400">
                    Accent Gradient (Legacy/Card)
                  </label>
                  <select
                    value={
                      PRESET_COLORS.includes(current.color)
                        ? current.color
                        : PRESET_COLORS[0]
                    }
                    onChange={(e) =>
                      updateCurrent((prev) => ({
                        ...prev,
                        color: e.target.value,
                      }))
                    }
                    className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm font-mono text-white"
                  >
                    {PRESET_COLORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-neutral-400">
                  Short Summary (Index Row &amp; Preview Card)
                </label>
                <textarea
                  rows={2}
                  value={current.desc}
                  onChange={(e) =>
                    updateCurrent((prev) => ({
                      ...prev,
                      desc: e.target.value,
                    }))
                  }
                  className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-neutral-400">
                  Full Case Study Description
                </label>
                <textarea
                  rows={4}
                  value={current.details.description}
                  onChange={(e) =>
                    updateCurrent((prev) => ({
                      ...prev,
                      details: {
                        ...prev.details,
                        description: e.target.value,
                      },
                    }))
                  }
                  className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            {/* FEATURES & TECHNOLOGIES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
                <div className="font-mono text-xs text-[#ccff00] uppercase border-b border-neutral-800 pb-2">
                  [IMPLEMENTED FEATURES // {current.details.features.length}]
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newFeature.trim()) {
                        e.preventDefault();
                        updateCurrent((prev) => ({
                          ...prev,
                          details: {
                            ...prev.details,
                            features: [
                              ...prev.details.features,
                              newFeature.trim(),
                            ],
                          },
                        }));
                        setNewFeature("");
                      }
                    }}
                    placeholder="Add feature bullet..."
                    className="flex-1 bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFeature.trim()) return;
                      updateCurrent((prev) => ({
                        ...prev,
                        details: {
                          ...prev.details,
                          features: [
                            ...prev.details.features,
                            newFeature.trim(),
                          ],
                        },
                      }));
                      setNewFeature("");
                    }}
                    className="px-3 py-2 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase"
                  >
                    ADD
                  </button>
                </div>

                <ul className="space-y-2 max-h-60 overflow-y-auto">
                  {current.details.features.map((feat, idx) => (
                    <li
                      key={`${idx}-${feat.slice(0, 12)}`}
                      className="flex items-center gap-2 border border-neutral-800 bg-black p-2"
                    >
                      <input
                        type="text"
                        value={feat}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrent((prev) => ({
                            ...prev,
                            details: {
                              ...prev.details,
                              features: prev.details.features.map((f, i) =>
                                i === idx ? val : f
                              ),
                            },
                          }));
                        }}
                        className="flex-1 bg-transparent text-xs text-neutral-200 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent((prev) => ({
                            ...prev,
                            details: {
                              ...prev.details,
                              features: prev.details.features.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="font-mono text-[10px] text-rose-400 hover:text-rose-300 px-1.5"
                      >
                        DEL
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
                <div className="font-mono text-xs text-cyan-400 uppercase border-b border-neutral-800 pb-2">
                  [TECH STACK TAGS // {current.details.technologies.length}]
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTech}
                    onChange={(e) => setNewTech(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newTech.trim()) {
                        e.preventDefault();
                        updateCurrent((prev) => ({
                          ...prev,
                          details: {
                            ...prev.details,
                            technologies: [
                              ...prev.details.technologies,
                              newTech.trim(),
                            ],
                          },
                        }));
                        setNewTech("");
                      }
                    }}
                    placeholder="e.g. Next.js, Prisma, Zod..."
                    className="flex-1 bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTech.trim()) return;
                      updateCurrent((prev) => ({
                        ...prev,
                        details: {
                          ...prev.details,
                          technologies: [
                            ...prev.details.technologies,
                            newTech.trim(),
                          ],
                        },
                      }));
                      setNewTech("");
                    }}
                    className="px-3 py-2 bg-cyan-400 text-black font-mono text-xs font-bold uppercase"
                  >
                    ADD
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {current.details.technologies.map((tech, idx) => (
                    <span
                      key={`${tech}-${idx}`}
                      className="inline-flex items-center gap-2 px-2.5 py-1 border border-neutral-800 bg-black font-mono text-xs text-neutral-200"
                    >
                      <span>{tech}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent((prev) => ({
                            ...prev,
                            details: {
                              ...prev.details,
                              technologies: prev.details.technologies.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="text-rose-400 hover:text-rose-300"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* MEDIA UPLOADER + GALLERY MANAGER */}
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                <div>
                  <div className="font-mono text-xs text-[#ccff00] uppercase">
                    [MEDIA &amp; SCREENSHOT GALLERY //{" "}
                    {current.details.images.length}]
                  </div>
                  <div className="font-mono text-[11px] text-neutral-500 mt-0.5">
                    Unlinking removes paths from JSON only — files stay safe on
                    disk.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAssetBrowser((v) => !v)}
                  className="px-3 py-1.5 border border-neutral-700 bg-neutral-900 hover:border-[#ccff00] font-mono text-xs text-white"
                >
                  {showAssetBrowser
                    ? "CLOSE ASSET BROWSER"
                    : `BROWSE PUBLIC/PROJECTS [${mediaAssets.length}]`}
                </button>
              </div>

              {/* COVER IMAGE INPUT */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-neutral-400">
                  Cover Image Path (Preview Card)
                </label>
                <input
                  type="text"
                  value={current.img}
                  onChange={(e) =>
                    updateCurrent((prev) => ({ ...prev, img: e.target.value }))
                  }
                  className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              {/* DRAG & DROP UPLOAD ZONE */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-400">
                  <span>UPLOAD TARGET FOLDER:</span>
                  <div className="flex items-center gap-2">
                    <select
                      value={uploadFolderOverride || current.slug}
                      onChange={(e) => setUploadFolderOverride(e.target.value)}
                      className="bg-black border border-neutral-800 px-2 py-1 text-xs text-[#ccff00]"
                    >
                      {uniqueFolders.map((folder) => (
                        <option key={folder} value={folder}>
                          public/projects/{folder}/
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files.length > 0) {
                      void uploadFiles(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? "border-[#ccff00] bg-[#ccff00]/10"
                      : "border-neutral-700 bg-black hover:border-neutral-500"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        void uploadFiles(e.target.files);
                        e.target.value = "";
                      }
                    }}
                  />
                  <div className="font-mono text-xs text-white uppercase">
                    {isUploading
                      ? "UPLOADING & VALIDATING MAGIC BYTES..."
                      : "DROP SCREENSHOTS HERE OR CLICK TO UPLOAD"}
                  </div>
                  <div className="font-mono text-[11px] text-neutral-500 mt-1">
                    PNG, JPG, WEBP, SVG · Max 10 MB · Auto-appends to gallery
                  </div>
                </div>
              </div>

              {/* MANUAL PATH ADD */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualImagePath}
                  onChange={(e) => setManualImagePath(e.target.value)}
                  placeholder="/projects/folder/screenshot.png"
                  className="flex-1 bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-3 py-2 text-xs font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = manualImagePath.trim();
                    if (!trimmed) return;
                    handleAttachExistingAsset(trimmed);
                    setManualImagePath("");
                  }}
                  className="px-4 py-2 border border-neutral-700 bg-neutral-900 hover:border-white font-mono text-xs text-white uppercase"
                >
                  ATTACH PATH
                </button>
              </div>

              {/* EXISTING ASSET BROWSER */}
              {showAssetBrowser && (
                <div className="border border-neutral-800 bg-black p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-neutral-300 uppercase">
                      EXISTING DISK ASSETS (CLICK TO ATTACH OR SET COVER)
                    </span>
                    <select
                      value={assetFilterFolder}
                      onChange={(e) => setAssetFilterFolder(e.target.value)}
                      className="bg-neutral-900 border border-neutral-700 px-2 py-1 font-mono text-xs text-white"
                    >
                      <option value="all">ALL FOLDERS</option>
                      {mediaFolders.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-72 overflow-y-auto">
                    {filteredAssets.map((asset) => {
                      const inGallery = current.details.images.includes(
                        asset.path
                      );
                      return (
                        <div
                          key={asset.path}
                          className="border border-neutral-800 bg-neutral-950 p-2 space-y-2"
                        >
                          <div className="relative h-20 w-full bg-black overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={asset.path}
                              alt={asset.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="font-mono text-[10px] text-neutral-400 truncate">
                            {asset.folder}/{asset.name}
                          </div>
                          <div className="flex gap-1 font-mono text-[10px]">
                            <button
                              type="button"
                              onClick={() =>
                                handleAttachExistingAsset(asset.path)
                              }
                              disabled={inGallery}
                              className="flex-1 py-1 border border-neutral-700 text-neutral-200 hover:border-[#ccff00] disabled:opacity-40"
                            >
                              {inGallery ? "ADDED" : "+ GALLERY"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCurrent((prev) => ({
                                  ...prev,
                                  img: asset.path,
                                }))
                              }
                              className="px-2 py-1 border border-neutral-700 text-[#ccff00] hover:bg-[#ccff00] hover:text-black"
                            >
                              COVER
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* GALLERY GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {current.details.images.map((imgPath, imgIdx) => {
                  const isCover = current.img === imgPath;
                  return (
                    <div
                      key={`${imgPath}-${imgIdx}`}
                      className={`border p-2.5 bg-black space-y-2 ${
                        isCover ? "border-[#ccff00]" : "border-neutral-800"
                      }`}
                    >
                      <div className="relative h-32 w-full bg-neutral-900 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgPath}
                          alt={`Screenshot ${imgIdx + 1}`}
                          className="w-full h-full object-cover object-top"
                        />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/85 border border-neutral-700 font-mono text-[10px] text-white">
                          [{String(imgIdx + 1).padStart(2, "0")}]
                        </span>
                        {isCover && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-[#ccff00] text-black font-mono text-[10px] font-bold">
                            COVER
                          </span>
                        )}
                      </div>

                      <div className="font-mono text-[10px] text-neutral-400 truncate">
                        {imgPath}
                      </div>

                      <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveGalleryImage(imgIdx, -1)}
                            disabled={imgIdx === 0}
                            className="px-2 py-1 border border-neutral-800 text-neutral-300 disabled:opacity-30"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveGalleryImage(imgIdx, 1)}
                            disabled={
                              imgIdx === current.details.images.length - 1
                            }
                            className="px-2 py-1 border border-neutral-800 text-neutral-300 disabled:opacity-30"
                          >
                            →
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateCurrent((prev) => ({
                              ...prev,
                              img: imgPath,
                            }))
                          }
                          className="px-2 py-1 border border-neutral-800 text-[#ccff00] hover:border-[#ccff00]"
                        >
                          SET COVER
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUnlinkGalleryImage(imgPath)}
                          className="px-2 py-1 border border-neutral-800 text-rose-400 hover:border-rose-400"
                        >
                          UNLINK
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
