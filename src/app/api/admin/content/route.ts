import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ZodError, z } from "zod";
import { guardAdminApi } from "@/lib/admin-guard";
import {
  ContentSection,
  getExperience,
  getFullContentBundle,
  getProjects,
  getSiteConfig,
  getSkills,
} from "@/lib/content";
import { saveContentSection, saveFullContentBundle } from "@/lib/file-store";

export const dynamic = "force-dynamic";

const SectionQuerySchema = z.enum(["projects", "site", "experience", "skills"]);

const UpdateBodySchema = z.union([
  z.object({
    section: SectionQuerySchema,
    data: z.unknown(),
  }),
  z.object({
    bundle: z.unknown(),
  }),
]);

function readSingleSection(section: ContentSection) {
  switch (section) {
    case "projects":
      return getProjects({ includeDrafts: true });
    case "site":
      return getSiteConfig();
    case "experience":
      return getExperience();
    case "skills":
      return getSkills();
  }
}

export async function GET(req: Request) {
  const blocked = guardAdminApi(req);
  if (blocked) return blocked;

  const url = new URL(req.url);
  const sectionParam = url.searchParams.get("section");

  if (sectionParam) {
    const parsedSection = SectionQuerySchema.safeParse(sectionParam);
    if (!parsedSection.success) {
      return NextResponse.json(
        { error: "Invalid section parameter" },
        { status: 400 }
      );
    }
    return NextResponse.json({
      section: parsedSection.data,
      data: readSingleSection(parsedSection.data),
    });
  }

  return NextResponse.json({ bundle: getFullContentBundle() });
}

export async function PUT(req: Request) {
  const blocked = guardAdminApi(req);
  if (blocked) return blocked;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsedBody = UpdateBodySchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error: "Malformed request payload",
        issues: parsedBody.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    if ("bundle" in parsedBody.data) {
      const savedBundle = saveFullContentBundle(parsedBody.data.bundle);
      revalidatePath("/");
      revalidatePath("/sitemap.xml");
      revalidatePath("/project/[id]", "page");
      return NextResponse.json({ ok: true, bundle: savedBundle });
    }

    const saved = saveContentSection(
      parsedBody.data.section,
      parsedBody.data.data
    );
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    revalidatePath("/project/[id]", "page");
    return NextResponse.json({
      ok: true,
      section: parsedBody.data.section,
      data: saved,
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Validation failed",
          issues: err.issues,
        },
        { status: 400 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to save content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
