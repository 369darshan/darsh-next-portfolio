import fs from "node:fs";
import path from "node:path";
import { ContentSection, DATA_FILES } from "./content";
import {
  ContentBundle,
  ContentBundleSchema,
  ExperienceArraySchema,
  ProjectsArraySchema,
  SiteConfigSchema,
  SkillsArraySchema,
} from "./schemas";

const SECTION_SCHEMAS = {
  projects: ProjectsArraySchema,
  site: SiteConfigSchema,
  experience: ExperienceArraySchema,
  skills: SkillsArraySchema,
} as const;

export function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });

  const serialized = `${JSON.stringify(data, null, 2)}\n`;
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;

  try {
    fs.writeFileSync(tmpPath, serialized, { encoding: "utf8", mode: 0o644 });
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try {
        fs.unlinkSync(tmpPath);
      } catch {
        // Ignore cleanup failure
      }
    }
    throw err;
  }
}

export function saveContentSection<K extends ContentSection>(
  section: K,
  payload: unknown
) {
  const schema = SECTION_SCHEMAS[section];
  const validated = schema.parse(payload);
  writeJsonAtomic(DATA_FILES[section], validated);
  return validated;
}

export function saveFullContentBundle(payload: unknown): ContentBundle {
  const validated = ContentBundleSchema.parse(payload);
  writeJsonAtomic(DATA_FILES.projects, validated.projects);
  writeJsonAtomic(DATA_FILES.site, validated.site);
  writeJsonAtomic(DATA_FILES.experience, validated.experience);
  writeJsonAtomic(DATA_FILES.skills, validated.skills);
  return validated;
}
