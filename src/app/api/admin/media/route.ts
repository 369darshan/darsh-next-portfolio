import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { guardAdminApi } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

const PROJECTS_PUBLIC_DIR = path.join(process.cwd(), "public", "projects");
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const FOLDER_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/;

interface MediaAsset {
  folder: string;
  name: string;
  path: string;
  size: number;
}

function isInsideProjectsDir(targetPath: string): boolean {
  const resolved = path.resolve(targetPath);
  const root = path.resolve(PROJECTS_PUBLIC_DIR);
  return resolved === root || resolved.startsWith(root + path.sep);
}

function validateImageSignature(buf: Buffer, ext: string): boolean {
  if (ext === ".png") {
    return (
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return (
      buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
    );
  }
  if (ext === ".webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".svg") {
    const text = buf.toString("utf8").trimStart().toLowerCase();
    if (!text.startsWith("<svg") && !text.startsWith("<?xml")) {
      return false;
    }
    if (
      /<(script|foreignobject|iframe|object|embed)[\s>/]/i.test(text) ||
      /\son[a-z]+\s*=/i.test(text) ||
      /(javascript:|vbscript:|data:text\/html)/i.test(text)
    ) {
      return false;
    }
    return true;
  }
  return false;
}

function sanitizeFileName(rawName: string): { base: string; ext: string } | null {
  const baseName = path.basename(rawName);
  const ext = path.extname(baseName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return null;
  }
  const stem = path
    .basename(baseName, path.extname(baseName))
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return {
    base: stem || "asset",
    ext,
  };
}

export async function GET(req: Request) {
  const blocked = guardAdminApi(req);
  if (blocked) return blocked;

  fs.mkdirSync(PROJECTS_PUBLIC_DIR, { recursive: true });
  const entries = fs.readdirSync(PROJECTS_PUBLIC_DIR, { withFileTypes: true });
  const folders: string[] = [];
  const files: MediaAsset[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const folderPath = path.join(PROJECTS_PUBLIC_DIR, entry.name);
    if (!isInsideProjectsDir(folderPath)) continue;
    folders.push(entry.name);

    const children = fs.readdirSync(folderPath, { withFileTypes: true });
    for (const child of children) {
      if (!child.isFile()) continue;
      const ext = path.extname(child.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) continue;
      const filePath = path.join(folderPath, child.name);
      const stat = fs.statSync(filePath);
      files.push({
        folder: entry.name,
        name: child.name,
        path: `/projects/${entry.name}/${child.name}`,
        size: stat.size,
      });
    }
  }

  folders.sort((a, b) => a.localeCompare(b));
  files.sort((a, b) => a.path.localeCompare(b.path));

  return NextResponse.json({ folders, files });
}

export async function POST(req: Request) {
  const blocked = guardAdminApi(req);
  if (blocked) return blocked;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data" },
      { status: 400 }
    );
  }

  const folderRaw = String(formData.get("folder") ?? "").trim();
  if (!FOLDER_REGEX.test(folderRaw)) {
    return NextResponse.json(
      {
        error:
          "Folder/slug must be 1-80 alphanumeric, hyphen, or underscore characters",
      },
      { status: 400 }
    );
  }

  const uploadedFile = formData.get("file");
  if (!(uploadedFile instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (uploadedFile.size === 0 || uploadedFile.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File size must be between 1 byte and 10 MB" },
      { status: 400 }
    );
  }

  const sanitized = sanitizeFileName(uploadedFile.name);
  if (!sanitized) {
    return NextResponse.json(
      { error: "Unsupported file type. Allowed: PNG, JPG, WEBP, SVG" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await uploadedFile.arrayBuffer());
  if (!validateImageSignature(buffer, sanitized.ext)) {
    return NextResponse.json(
      { error: "File content failed image signature validation" },
      { status: 400 }
    );
  }

  const targetDir = path.join(PROJECTS_PUBLIC_DIR, folderRaw);
  if (!isInsideProjectsDir(targetDir)) {
    return NextResponse.json({ error: "Invalid folder path" }, { status: 400 });
  }

  fs.mkdirSync(targetDir, { recursive: true });

  let finalName = `${sanitized.base}${sanitized.ext}`;
  let targetFile = path.join(targetDir, finalName);
  if (fs.existsSync(targetFile)) {
    finalName = `${sanitized.base}-${Date.now()}${sanitized.ext}`;
    targetFile = path.join(targetDir, finalName);
  }

  if (!isInsideProjectsDir(targetFile)) {
    return NextResponse.json({ error: "Invalid target file path" }, { status: 400 });
  }

  fs.writeFileSync(targetFile, buffer, { mode: 0o644 });

  return NextResponse.json({
    ok: true,
    asset: {
      folder: folderRaw,
      name: finalName,
      path: `/projects/${folderRaw}/${finalName}`,
      size: buffer.length,
    },
  });
}
