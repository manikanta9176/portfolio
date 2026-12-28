import { connection } from "next/server";
import { portrait, professionalSummary } from "@/lib/career";
import { portfolioMode } from "@/lib/mode";
import type { Metadata } from "next";
import { siteConfig as me } from "@/lib/profile";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "./globals.css";

const title = `${me.name} — ${me.role}`;
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const mode = portfolioMode(process.env.PORTFOLIO_MODE);
  const professional = mode === "professional";
  const image = {
    professional: portrait,
    islands: "/art/islands-preview.jpg",
    train: "/art/train.webp",
    computer: "/art/computer.webp",
    apartment: "/art/apartment.webp",
    day: "/art/day.webp",
  }[mode];
  const description = professional ? professionalSummary : me.description;
  return {
    metadataBase: new URL(me.url),
    title,
    description,
    alternates: { canonical: me.url },
    openGraph: {
      type: "website",
      title,
      description,
      url: me.url,
      images: [{ url: image, alt: title }],
    },
    twitter: { card: professional ? "summary" : "summary_large_image", title, images: [image] },
  };
}

const profile = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: me.name,
  jobTitle: me.role,
  url: me.url,
  email: me.email,
  workLocation: { "@type": "Place", name: me.city },
  sameAs: [me.github, me.linkedin],
  knowsAbout: ["React", "Next.js", "TypeScript", "GraphQL", "Deployment tooling"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profile) }}
        />
        {children}
      </body>
    </html>
  );
}
