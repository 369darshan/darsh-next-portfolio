import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  ContentBundle,
  ExperienceArraySchema,
  ExperienceItem,
  ProjectRecord,
  ProjectsArraySchema,
  SiteConfig,
  SiteConfigSchema,
  SkillGroupRecord,
  SkillsArraySchema,
} from "./schemas";

export const DATA_DIR = path.join(process.cwd(), "src", "data");

export const DATA_FILES = {
  projects: path.join(DATA_DIR, "projects.json"),
  site: path.join(DATA_DIR, "site.json"),
  experience: path.join(DATA_DIR, "experience.json"),
  skills: path.join(DATA_DIR, "skills.json"),
} as const;

export type ContentSection = keyof typeof DATA_FILES;

function readValidatedJson<T>(filePath: string, schema: z.ZodType<T>): T {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  return schema.parse(parsed);
}

export function getProjects(options?: { includeDrafts?: boolean }): ProjectRecord[] {
  const includeDrafts = options?.includeDrafts ?? false;
  const projects = readValidatedJson(DATA_FILES.projects, ProjectsArraySchema);
  return includeDrafts
    ? projects
    : projects.filter((project) => project.status === "published");
}

export function getProjectById(
  id: number,
  options?: { includeDrafts?: boolean }
): ProjectRecord | undefined {
  return getProjects(options).find((project) => project.id === id);
}

export function getSiteConfig(): SiteConfig {
  return readValidatedJson(DATA_FILES.site, SiteConfigSchema);
}

export function getExperience(): ExperienceItem[] {
  return readValidatedJson(DATA_FILES.experience, ExperienceArraySchema);
}

export function getSkills(): SkillGroupRecord[] {
  return readValidatedJson(DATA_FILES.skills, SkillsArraySchema);
}

export function getFullContentBundle(): ContentBundle {
  return {
    projects: getProjects({ includeDrafts: true }),
    site: getSiteConfig(),
    experience: getExperience(),
    skills: getSkills(),
  };
}
