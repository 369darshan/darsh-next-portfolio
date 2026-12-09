"use client";

import React, { useEffect, useRef, useState } from "react";
import { ContentBundleSchema, type ContentBundle } from "@/lib/schemas";

export interface GitStatusPayload {
  available: boolean;
  branch: string;
  changes: { status: string; file: string }[];
  diffStat: string;
  error?: string;
}

interface BackupGitManagerProps {
  bundle: ContentBundle;
  gitStatus: GitStatusPayload | null;
  onRefreshGit: () => Promise<void>;
  onImportBundle: (bundle: ContentBundle) => Promise<void>;
  onNotify: (type: "ok" | "err", message: string) => void;
}

export function BackupGitManager({
  bundle,
  gitStatus,
  onRefreshGit,
  onImportBundle,
  onNotify,
}: BackupGitManagerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (revokeTimerRef.current) clearTimeout(revokeTimerRef.current);
    };
  }, []);

  const commitCommand =
    'git add src/data public/projects && git commit -m "chore(content): update portfolio via local cms" && git push';

  const handleExport = () => {
    const json = `${JSON.stringify(bundle, null, 2)}\n`;
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `darsh-portfolio-backup-${stamp}.json`;
    a.click();
    if (revokeTimerRef.current) clearTimeout(revokeTimerRef.current);
    revokeTimerRef.current = setTimeout(() => {
      URL.revokeObjectURL(url);
      revokeTimerRef.current = null;
    }, 1000);
    onNotify("ok", "Exported full JSON backup.");
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const raw: unknown = JSON.parse(text);
      const parsed = ContentBundleSchema.safeParse(raw);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        onNotify(
          "err",
          `Invalid backup schema: ${firstIssue?.path.join(".") || "root"} — ${
            firstIssue?.message ?? "validation failed"
          }`
        );
        return;
      }
      await onImportBundle(parsed.data);
    } catch (err) {
      onNotify(
        "err",
        err instanceof Error ? err.message : "Failed to parse JSON backup"
      );
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(commitCommand);
      setCopiedCmd(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedCmd(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      onNotify("err", "Clipboard write failed.");
    }
  };

  return (
    <div className="space-y-6">
      {/* BACKUP EXPORT / IMPORT */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="font-mono text-xs text-[#ccff00] uppercase border-b border-neutral-800 pb-3">
          [JSON SNAPSHOT BACKUP &amp; RESTORE]
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Export a single Zod-validated JSON bundle containing all Selected
          Works ({bundle.projects.length}), Site Config, Experience (
          {bundle.experience.length}), and Skills ({bundle.skills.length}), or
          restore from a previous snapshot.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="px-5 py-2.5 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase hover:bg-white transition-colors"
          >
            DOWNLOAD JSON BACKUP
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-5 py-2.5 border border-neutral-700 bg-neutral-900 hover:border-white font-mono text-xs font-bold uppercase text-white transition-colors"
          >
            IMPORT &amp; VALIDATE JSON
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleImportFile(file);
                e.target.value = "";
              }
            }}
          />
        </div>
      </div>

      {/* READ-ONLY GIT STATUS */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div>
            <div className="font-mono text-xs text-white uppercase">
              [READ-ONLY GIT STATUS // SRC/DATA &amp; PUBLIC/PROJECTS]
            </div>
            {gitStatus?.branch && (
              <div className="font-mono text-[11px] text-neutral-500 mt-0.5">
                BRANCH: {gitStatus.branch}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => void onRefreshGit()}
            className="px-3 py-1.5 border border-neutral-700 bg-neutral-900 hover:border-[#ccff00] font-mono text-xs text-white"
          >
            REFRESH GIT
          </button>
        </div>

        {!gitStatus ? (
          <div className="font-mono text-xs text-neutral-500">
            Loading git status...
          </div>
        ) : !gitStatus.available ? (
          <div className="font-mono text-xs text-rose-400">
            Git unavailable: {gitStatus.error}
          </div>
        ) : gitStatus.changes.length === 0 ? (
          <div className="p-3 border border-neutral-800 bg-black font-mono text-xs text-[#ccff00]">
            [CLEAN] No uncommitted changes in src/data or public/projects.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="border border-neutral-800 bg-black divide-y divide-neutral-900">
              {gitStatus.changes.map((c) => (
                <div
                  key={`${c.status}-${c.file}`}
                  className="px-3 py-2 flex items-center justify-between font-mono text-xs"
                >
                  <span className="text-neutral-200">{c.file}</span>
                  <span className="px-2 py-0.5 border border-amber-500/40 bg-amber-500/10 text-amber-300 text-[10px]">
                    {c.status}
                  </span>
                </div>
              ))}
            </div>

            {gitStatus.diffStat && (
              <pre className="p-3 border border-neutral-800 bg-black font-mono text-[11px] text-neutral-400 overflow-x-auto">
                {gitStatus.diffStat}
              </pre>
            )}
          </div>
        )}

        <div className="border border-neutral-800 bg-black p-4 space-y-2">
          <div className="flex items-center justify-between font-mono text-[11px] text-neutral-400">
            <span>PUBLISH COMMAND (RUN IN TERMINAL WHEN READY)</span>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="text-[#ccff00] hover:underline"
            >
              {copiedCmd ? "COPIED" : "COPY"}
            </button>
          </div>
          <code className="block font-mono text-xs text-neutral-200 break-all">
            {commitCommand}
          </code>
        </div>
      </div>
    </div>
  );
}
