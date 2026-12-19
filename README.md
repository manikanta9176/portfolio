# Manikanta Potnuru

![Manikanta Potnuru’s pixel-art studio floating above Hyderabad](public/art/preview.jpg)

My personal portfolio, built with Next.js, TypeScript and CSS. A floating studio overlooks Hyderabad, with a local clock, a day/night switch and a short original Web Audio loop. Music starts only when enabled. The site respects reduced-motion preferences.

## Development

Use Node.js 22 or 24 and pnpm 10.33.2.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). To run the production checks locally, use the same commands as CI.

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

## Editing the site

- [Profile and project data](src/lib/profile.ts) contains the timeline, contact information and public repository links. Use repository names from the personal GitHub account.
- [Page](src/app/page.tsx) contains the introduction, work, bio and contact sections.
- [Scene](src/components/scene.tsx) and [styles](src/app/globals.css) control the illustration, layout, themes and motion.
- [Controls](src/components/controls.tsx) handles the mobile menu, Hyderabad time, theme switch and music.
- [Artwork](public/art) includes the original generated sky and studio, screenshots of PlayDeck and Uivaro Terrace, and the social preview. Jersey 10 and DM Sans are served locally through Fontsource.

Deployment settings for Vercel and dFlow are included. The sitemap, canonical URL and social metadata use the domain in the profile data.

[Previous portfolio and history](https://github.com/manikanta9176/portfolio-legacy)
