import { HomeClient } from "./components/HomeClient";
import {
  getExperience,
  getProjects,
  getSiteConfig,
  getSkills,
} from "@/lib/content";

export default function HomePage() {
  const projects = getProjects({ includeDrafts: false });
  const rawSite = getSiteConfig();
  const site = {
    ...rawSite,
    socials: {
      ...rawSite.socials,
      githubUrl: rawSite.socials.showGithub ? rawSite.socials.githubUrl : "",
      githubHandle: rawSite.socials.showGithub
        ? rawSite.socials.githubHandle
        : "",
      linkedinUrl: rawSite.socials.showLinkedin
        ? rawSite.socials.linkedinUrl
        : "",
    },
  };
  const experience = getExperience();
  const skills = getSkills();

  return (
    <HomeClient
      projects={projects}
      site={site}
      experience={experience}
      skills={skills}
    />
  );
}
