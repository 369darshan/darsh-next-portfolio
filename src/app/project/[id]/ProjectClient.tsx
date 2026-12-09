"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import { EditorialNavbar } from "../../components/EditorialNavbar";
import { CursorGlow } from "../../components/CursorGlow";
import { NovuShineCard } from "../../components/NovuShineCard";
import { IconArrowRight, IconArrowUpRight } from "../../components/Icons";
import { ProjectItem } from "../../utils/projectsData";

interface ProjectClientProps {
  item: ProjectItem;
  githubUrl?: string;
  linkedinUrl?: string;
  showGithub?: boolean;
  showLinkedin?: boolean;
  footerStackNote?: string;
}

const ProjectClient = ({
  item,
  githubUrl,
  linkedinUrl,
  showGithub = true,
  showLinkedin = true,
  footerStackNote = "BUILT WITH NEXT.JS 14 · TYPESCRIPT · TAILWIND",
}: ProjectClientProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);

  const slides = item.details.images.map((image) => ({
    src: image,
  }));

  const indexLabel = String(item.id).padStart(2, "0");

  return (
    <div className="relative min-h-screen bg-[#09090b] text-[#f4f4f0] font-sans selection:bg-[#ccff00] selection:text-black overflow-x-clip">
      <CursorGlow />
      <EditorialNavbar
        githubUrl={githubUrl}
        linkedinUrl={linkedinUrl}
        showGithub={showGithub}
        showLinkedin={showLinkedin}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">
        {/* TOP BREADCRUMB */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4 font-mono text-xs text-neutral-400">
          <Link
            href="/#project-index"
            className="hover:text-[#ccff00] transition-colors flex items-center gap-2"
          >
            <span>← BACK TO WORKS</span>
          </Link>
          <span className="text-[#ccff00]">[CASE STUDY // {indexLabel}]</span>
        </div>

        {/* HEADER */}
        <section className="space-y-6">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.95]">
            {item.title}
          </h1>
          <p className="text-lg sm:text-xl text-neutral-400 max-w-3xl font-light leading-relaxed">
            {item.desc}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {item.link ? (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-[#ccff00] text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-2"
              >
                <span>OPEN LIVE DEMO</span>
                <IconArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <span className="px-5 py-3 border border-neutral-800 bg-neutral-900 font-mono text-xs uppercase text-neutral-400">
                PRIVATE / ARCHIVED BUILD
              </span>
            )}
            <span className="font-mono text-xs text-neutral-500">
              CLICK ANY SCREENSHOT TO ZOOM [{item.details.images.length} ASSETS]
            </span>
          </div>
        </section>

        {/* SCREENSHOT GALLERY */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3 font-mono text-xs text-neutral-400">
            <span>[VISUAL ARTIFACTS]</span>
            <span>LIGHTBOX ZOOM ENABLED</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {item.details.images.map((image, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setPhotoIndex(index);
                  setIsOpen(true);
                }}
                className="relative h-64 w-full border border-neutral-800 bg-black overflow-hidden group text-left hover:border-[#ccff00] transition-colors"
              >
                <Image
                  src={image}
                  alt={`${item.title} screenshot ${index + 1}`}
                  fill
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority={index === 0}
                />
                <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 border border-neutral-700 font-mono text-[10px] text-neutral-200 group-hover:border-[#ccff00] group-hover:text-[#ccff00]">
                  [{String(index + 1).padStart(2, "0")}] ZOOM
                </div>
              </button>
            ))}
          </div>

          <Lightbox
            open={isOpen}
            close={() => setIsOpen(false)}
            index={photoIndex}
            slides={slides}
            plugins={[Zoom]}
            zoom={{
              maxZoomPixelRatio: 5,
              scrollToZoom: true,
              wheelZoomDistanceFactor: 300,
            }}
            carousel={{ finite: true }}
            animation={{ swipe: 250 }}
            styles={{
              container: {
                backgroundColor: "rgba(0, 0, 0, .94)",
              },
            }}
          />
        </section>

        {/* OVERVIEW + STACK */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <NovuShineCard glowColor="lime" className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className="font-mono text-xs text-[#ccff00] uppercase">
                [ARCHITECTURE &amp; OVERVIEW]
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight">
                System Breakdown
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-light">
                {item.details.description}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="font-mono text-xs text-neutral-400 uppercase">
                [IMPLEMENTED FEATURES]
              </div>
              <ul className="space-y-2 text-sm text-neutral-200">
                {item.details.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="font-mono text-[#ccff00]">/</span>
                    <span className="font-light">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </NovuShineCard>

          <NovuShineCard
            glowColor="cyan"
            className="lg:col-span-5 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <span className="font-mono text-xs text-cyan-400 uppercase">
                [TECH STACK]
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Core Technologies
              </h2>
              <div className="flex flex-wrap gap-2">
                {item.details.technologies.map((tech, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 border border-neutral-800 bg-black/60 font-mono text-xs text-neutral-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-wrap gap-3">
              <Link
                href="/#project-index"
                className="px-5 py-3 border border-neutral-700 bg-neutral-900 hover:border-white font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors"
              >
                ← ALL WORKS
              </Link>
              <Link
                href="/#contact"
                className="px-5 py-3 bg-[#ccff00] text-black hover:bg-white font-mono text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
              >
                <span>DISCUSS SIMILAR BUILD</span>
                <IconArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </NovuShineCard>
        </section>

        <footer className="border-t border-neutral-800 pt-6 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-neutral-500">
          <div>DARSH.DEV // CASE STUDY {indexLabel}</div>
          <div>{footerStackNote}</div>
        </footer>
      </main>
    </div>
  );
};

export default ProjectClient;
