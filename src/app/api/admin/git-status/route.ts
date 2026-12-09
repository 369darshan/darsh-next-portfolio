import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextResponse } from "next/server";
import { guardAdminApi } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);

interface GitChange {
  status: string;
  file: string;
}

export async function GET(req: Request) {
  const blocked = guardAdminApi(req);
  if (blocked) return blocked;

  const cwd = process.cwd();

  try {
    const [statusResult, diffStatResult, branchResult] = await Promise.all([
      execFileAsync(
        "git",
        ["status", "--porcelain", "--", "src/data", "public/projects"],
        { cwd }
      ),
      execFileAsync(
        "git",
        ["diff", "--stat", "--", "src/data", "public/projects"],
        { cwd }
      ),
      execFileAsync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd }),
    ]);

    const changes: GitChange[] = statusResult.stdout
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)
      .map((line) => ({
        status: line.slice(0, 2).trim() || "M",
        file: line.slice(3).trim(),
      }));

    return NextResponse.json({
      available: true,
      branch: branchResult.stdout.trim() || "main",
      changes,
      diffStat: diffStatResult.stdout.trim(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to read git status";
    return NextResponse.json({
      available: false,
      branch: "",
      changes: [],
      diffStat: "",
      error: message,
    });
  }
}
