import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getSiteConfig } from "@/lib/content";

const inter = Inter({ subsets: ["latin"] });

export function generateMetadata(): Metadata {
  const { seo, socials } = getSiteConfig();

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: seo.personName }],
    openGraph: {
      title: seo.ogTitle,
      description: seo.ogDescription,
      type: "website",
      locale: "en_US",
      url: seo.siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitterTitle,
      description: seo.twitterDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: seo.siteUrl,
    },
    ...(socials.showGithub && socials.githubUrl
      ? {
          other: {
            "github:url": socials.githubUrl,
          },
        }
      : {}),
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { seo, socials } = getSiteConfig();

  const sameAs = [
    socials.showGithub && socials.githubUrl ? socials.githubUrl : null,
    socials.showLinkedin && socials.linkedinUrl ? socials.linkedinUrl : null,
  ].filter((url): url is string => Boolean(url));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: seo.personName,
    jobTitle: seo.jobTitle,
    url: seo.siteUrl,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <html lang="en" className="scroll-smooth bg-[#09090b] text-[#f4f4f0]">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body
        className={`${inter.className} bg-[#09090b] text-[#f4f4f0] antialiased`}
        suppressHydrationWarning={true}
      >
        {children}
      </body>
    </html>
  );
}
