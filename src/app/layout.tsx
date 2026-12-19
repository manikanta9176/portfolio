import type { Metadata } from "next";
import { siteConfig as me } from "@/lib/profile";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/jersey-10/latin-400.css";
import "./globals.css";

const title = `${me.name} — ${me.role}`;
export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title,
  description: me.description,
  alternates: { canonical: me.url },
  openGraph: {
    type: "website",
    title,
    description: me.description,
    url: me.url,
    images: [{ url: "/art/preview.jpg", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, images: ["/art/preview.jpg"] },
};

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
