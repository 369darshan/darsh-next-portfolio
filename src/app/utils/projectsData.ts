import projectsData from "../../data/projects.json";
import type { ProjectRecord } from "../../lib/schemas";

export interface ProjectItem {
  id: number;
  color: string;
  title: string;
  desc: string;
  img: string;
  link: string;
  details: {
    description: string;
    features: string[];
    technologies: string[];
    images: string[];
  };
}

export const items: ProjectItem[] = (projectsData as ProjectRecord[]).filter(
  (project) => project.status !== "draft"
);
