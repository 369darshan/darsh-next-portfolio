import ProjectClient from "./ProjectClient";
import { getProjectById, getProjects, getSiteConfig } from "@/lib/content";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return getProjects({ includeDrafts: false }).map((item) => ({
    id: item.id.toString(),
  }));
}

interface ProjectPageProps {
  params: {
    id: string;
  };
}

const ProjectPage = ({ params }: ProjectPageProps) => {
  if (!/^\d+$/.test(params.id)) {
    notFound();
  }

  const parsedId = Number.parseInt(params.id, 10);
  if (Number.isNaN(parsedId)) {
    notFound();
  }

  const item = getProjectById(parsedId, { includeDrafts: false });
  if (!item) {
    notFound();
  }

  const site = getSiteConfig();

  return (
    <ProjectClient
      item={item}
      githubUrl={site.socials.showGithub ? site.socials.githubUrl : ""}
      linkedinUrl={site.socials.showLinkedin ? site.socials.linkedinUrl : ""}
      showGithub={site.socials.showGithub}
      showLinkedin={site.socials.showLinkedin}
      footerStackNote={site.sections.footerStackNote}
    />
  );
};

export default ProjectPage;
