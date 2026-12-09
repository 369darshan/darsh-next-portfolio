import { z } from "zod";

export const GlowColorSchema = z.enum(["lime", "cyan", "purple", "amber", "rose"]);
export type GlowColor = z.infer<typeof GlowColorSchema>;

export const ProjectStatusSchema = z.enum(["published", "draft"]);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

const SlugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case");

const SafeImagePathSchema = z
  .string()
  .trim()
  .min(1, "Image path is required")
  .refine(
    (val) => val.startsWith("/projects/") || val.startsWith("/"),
    "Image path must be a local public path starting with /"
  )
  .refine((val) => !val.includes(".."), "Invalid path traversal");

const OptionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Link must be empty or a valid http(s) URL"
  );

export const ProjectDetailsSchema = z.object({
  description: z.string().trim().min(1, "Overview description is required"),
  features: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  images: z.array(SafeImagePathSchema).default([]),
});

export const ProjectSchema = z.object({
  id: z.number().int().positive(),
  slug: SlugSchema,
  status: ProjectStatusSchema.default("published"),
  color: z.string().trim().min(1).default("from-lime-300 to-emerald-300"),
  title: z.string().trim().min(1, "Title is required").max(120),
  category: z.string().trim().min(1, "Category is required").max(80),
  year: z.string().trim().min(1, "Year is required").max(20),
  stack: z.string().trim().min(1, "Stack summary is required").max(160),
  desc: z.string().trim().min(1, "Short summary is required").max(500),
  img: SafeImagePathSchema,
  link: OptionalUrlSchema.default(""),
  details: ProjectDetailsSchema,
});

export const ProjectsArraySchema = z
  .array(ProjectSchema)
  .superRefine((projects, ctx) => {
    const seenIds = new Set<number>();
    const seenSlugs = new Set<string>();
    projects.forEach((p, idx) => {
      if (seenIds.has(p.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [idx, "id"],
          message: `Duplicate project ID: ${p.id}`,
        });
      }
      seenIds.add(p.id);
      if (seenSlugs.has(p.slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [idx, "slug"],
          message: `Duplicate project slug: ${p.slug}`,
        });
      }
      seenSlugs.add(p.slug);
    });
  });

export type ProjectRecord = z.infer<typeof ProjectSchema>;

export const TerminalMetricSchema = z.object({
  label: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(60),
});

const isValidHttpUrl = (val: string) => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const SocialsSchema = z
  .object({
    showGithub: z.boolean().default(true),
    githubUrl: z.string().trim().default(""),
    githubHandle: z.string().trim().max(60).default(""),
    showLinkedin: z.boolean().default(true),
    linkedinUrl: z.string().trim().default(""),
  })
  .superRefine((socials, ctx) => {
    if (socials.showGithub) {
      if (!isValidHttpUrl(socials.githubUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["githubUrl"],
          message: "Valid GitHub URL is required while GitHub is visible",
        });
      }
      if (!socials.githubHandle) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["githubHandle"],
          message: "GitHub handle is required while GitHub is visible",
        });
      }
    } else if (socials.githubUrl !== "" && !isValidHttpUrl(socials.githubUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["githubUrl"],
        message: "GitHub URL must be empty or a valid http(s) URL",
      });
    }

    if (socials.showLinkedin) {
      if (!isValidHttpUrl(socials.linkedinUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["linkedinUrl"],
          message: "Valid LinkedIn URL is required while LinkedIn is visible",
        });
      }
    } else if (
      socials.linkedinUrl !== "" &&
      !isValidHttpUrl(socials.linkedinUrl)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["linkedinUrl"],
        message: "LinkedIn URL must be empty or a valid http(s) URL",
      });
    }
  });

export type SocialsConfig = z.infer<typeof SocialsSchema>;

export const SiteConfigSchema = z.object({
  hero: z.object({
    indexCode: z.string().trim().min(1).max(40),
    availabilityStatus: z.string().trim().min(1).max(80),
    locationLabel: z.string().trim().min(1).max(80),
    headlinePrefix: z.string().trim().min(1).max(60),
    headlineAccent: z.string().trim().min(1).max(60),
    headlineSuffix: z.string().trim().min(1).max(60),
    bio: z.string().trim().min(1).max(500),
    email: z.string().trim().email("Valid email address is required"),
  }),
  ticker: z.array(z.string().trim().min(1).max(120)).min(1),
  terminal: z.object({
    workspacePrompt: z.string().trim().min(1).max(60),
    runtimeBadge: z.string().trim().min(1).max(60),
    coreStackText: z.string().trim().min(1).max(300),
    metrics: z.array(TerminalMetricSchema).min(1).max(8),
  }),
  sections: z.object({
    worksYearRange: z.string().trim().min(1).max(40),
    experiencePeriodRange: z.string().trim().min(1).max(60),
    footerEdition: z.string().trim().min(1).max(80),
    footerStackNote: z.string().trim().min(1).max(120),
  }),
  contact: z.object({
    headline: z.string().trim().min(1).max(140),
    subtext: z.string().trim().min(1).max(400),
  }),
  socials: SocialsSchema,
  seo: z.object({
    siteUrl: z.string().trim().url(),
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().min(1).max(400),
    keywords: z.array(z.string().trim().min(1)).min(1),
    ogTitle: z.string().trim().min(1).max(160),
    ogDescription: z.string().trim().min(1).max(400),
    twitterTitle: z.string().trim().min(1).max(160),
    twitterDescription: z.string().trim().min(1).max(400),
    personName: z.string().trim().min(1).max(80),
    jobTitle: z.string().trim().min(1).max(80),
  }),
});

export type SiteConfig = z.infer<typeof SiteConfigSchema>;

export const ExperienceItemSchema = z.object({
  code: z.string().trim().min(1).max(20),
  period: z.string().trim().min(1).max(60),
  role: z.string().trim().min(1).max(100),
  company: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(60),
  glowColor: GlowColorSchema,
  summary: z.string().trim().min(1).max(500),
  highlights: z.array(z.string().trim().min(1)).default([]),
  stack: z.array(z.string().trim().min(1)).default([]),
});

export const ExperienceArraySchema = z.array(ExperienceItemSchema);
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;

export const SkillGroupSchema = z.object({
  id: SlugSchema,
  code: z.string().trim().min(1).max(20),
  label: z.string().trim().min(1).max(80),
  glowColor: GlowColorSchema,
  items: z.array(z.string().trim().min(1)).min(1),
});

export const SkillsArraySchema = z
  .array(SkillGroupSchema)
  .superRefine((groups, ctx) => {
    const seen = new Set<string>();
    groups.forEach((g, idx) => {
      if (seen.has(g.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [idx, "id"],
          message: `Duplicate skill group id: ${g.id}`,
        });
      }
      seen.add(g.id);
    });
  });

export type SkillGroupRecord = z.infer<typeof SkillGroupSchema>;

export const ContentBundleSchema = z.object({
  projects: ProjectsArraySchema,
  site: SiteConfigSchema,
  experience: ExperienceArraySchema,
  skills: SkillsArraySchema,
});

export type ContentBundle = z.infer<typeof ContentBundleSchema>;
