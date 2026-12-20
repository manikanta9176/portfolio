# Manikanta Potnuru

![My floating studio above Hyderabad](public/art/preview.jpg)

Fly between four islands to see my projects, career and contact information. Scroll, swipe sideways or press the left and right arrow keys. Select an island to open it. Collect a star on each island for fireworks. The portfolio stays accessible regardless of game progress.

The speaker enables recorded ambience. The pause button or P stops motion. The site also follows the device’s reduced-motion preference. Tap the weather to preview other skies and choose Live to return. Press Escape to close a panel.

## Running locally

Use Node.js 22.18 or newer and pnpm 10.33.2.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). For production checks, run the following commands.

```sh
pnpm lint
pnpm exec tsc --noEmit
node --experimental-strip-types --test tests/weather.test.mjs
pnpm build
pnpm start
```

## How it works

- [Profile](src/lib/profile.ts) holds my timeline and personal GitHub projects. [Page](src/app/page.tsx) renders the portfolio content server-side.
- [World](src/components/world.tsx) manages travel, keyboard and touch input, accessible dialogs and the star hunt. Only the collected island numbers are saved locally.
- [Scene](src/components/scene.tsx) draws layered [weather and birds](src/lib/sky.ts) and [island details](src/lib/island.ts) with Canvas 2D. The artwork in public/art combines original generated islands with screenshots from my projects.
- [Soundscape](src/lib/audio.ts) mixes recorded loops and one-shot sounds on demand. See [recordings and credits](CREDITS.md).
- [Sky settings](src/components/controls.tsx) defaults to Hyderabad. With permission, the browser can use an approximate location for the session. Coordinates are rounded to one decimal place before leaving the device. The optional location clock uses the device time zone. Daylight is estimated from solar elevation independently of the network.
- [Forecast route](src/app/api/weather/route.ts) adapts the nearest hourly forecast from [MET Norway](https://api.met.no/weatherapi/locationforecast/2.0/documentation) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Symbols, wind, cloud cover and precipitation drive effects. Server requests are cached for an hour. Without a forecast, the sky follows daylight and defaults to a light breeze.

The weather route needs a Next.js server with outbound HTTPS. Deployment settings for Vercel and dFlow are included.

[Legacy portfolio and history](https://github.com/manikanta9176/portfolio-legacy)
