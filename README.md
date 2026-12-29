# Manikanta Potnuru

Flying Islands opens at the castle. The workshop, observatory and lighthouse lead to my work, experience and contact details. The printable résumé is at `/resume`.

## Choosing a portfolio

One Next.js build serves six designs. Set `PORTFOLIO_MODE` in `.env.local` at the project root or in your host’s environment settings. Restart the server after a change. On managed hosts, redeploy for the new setting to take effect. The server reads the value at request time, so you can reuse a production build.

| PORTFOLIO_MODE | Experience | Controls |
| --- | --- | --- |
| `professional` | Professional portfolio | Browse selected work, experience and technical skills. Open the résumé to print or save as PDF. |
| `islands` | Flying Islands | Scroll, swipe or use the arrow keys. Ring the castle bell or fly the Sky Courier mail route. |
| `train` | The Last Train Home | Board the train, choose a stop, drag the view, pull the brake or open the window. |
| `computer` | Inside My Computer | Launch the drone. Use the arrows to travel between memory, projects and contact. Drag to look around. |
| `apartment` | Mani’s Apartment | Rotate the room, change the lamp or play music. The desk, notebook, console and mailbox open different activities. |
| `day` | A Day in My Life | Play an interactive short, change the camera angle, solve a time zone puzzle and choose how to spend the evening. |

For example, add this line to `.env.local` before starting the dev server.

```dotenv
PORTFOLIO_MODE=islands
```

The default is `islands`. Whitespace and case are ignored. Missing, empty or unknown values load Flying Islands. Select `professional` for the traditional job application portfolio. [The example environment file](.env.example) lists all values.

The train, computer, apartment and day modes have a Menu with projects, story and contact details. Visitors can reach those sections without solving a puzzle. The computer, apartment and film use WebGL 2. If unavailable, they show stills with working navigation. The film follows its own morning-to-night timeline. The other scenes use local light or weather effects.

Sound starts on request. Train announcements use the browser’s speech synthesis when available. The apartment music has its own play button. Pause stops motion, and the site honors the device’s reduced-motion preference. Open the weather control to try a preset and choose Live to return. Press Escape to close any panel.

## Exploring the castle

Choose **Enter castle** or tap a building to load the WebGL 2 tour. Ring the gold switch to meet Mani, or open the doors yourself. Enable sound to hear the greeting. The captions and replies work with sound off. The time and weather change his routine, lighting and greeting.

Drag to look around. Walk using the joystick, WASD, the arrow keys or a tap on the ground. Press E to interact. Use **Map** or M to walk to a named destination or jump there instantly. Escape closes a conversation or map, then returns to the overview. With reduced motion enabled, guided walks jump directly to their destinations.

Light the fire in the great hall, visit the library for my story or open projects in the studio. Cross the three bridges to the workshop, observatory and lighthouse. You can also use the overview to access the portfolio without WebGL.

## Weather and wildlife

Choose **Sky settings → Use my location** to follow the local forecast, or keep Hyderabad as the default. The location is rounded to a tenth of a degree. The forecast refreshes every 30 minutes and when returning after a long absence. **Spring**, **Autumn**, **Drought**, **Rain**, **Storm** and **Snow** preview different conditions. Return to **Live** to restore the previous pond state.

Choose **Enter castle → Visit pond**. Rain lifts the waterline, cold weather builds ice, and switching from snow to sunshine lets meltwater run into the pond. Try approaching the tree beside the pond when the flock takes shelter. Wind and running water respond to the weather and your distance from the spring.

[The simulation](src/lib/habitat.ts) advances in fixed steps, with gusts, flock steering, perching, leaf fall and runoff shared between the overview and 3D tour. Seasonal colour is an estimate from latitude, date and temperature. The pond uses an accelerated water cycle for this fictional garden. It starts fresh on reload. No location history is saved.

## Flying the mail route

Open **Sky Courier** from any island. Hold the screen, Space or the up arrow to climb. Release to descend. Deliver at least eight of twelve letters by flying through the gold hoops. Center hits and consecutive deliveries earn bonus points. A storm hit costs one of three hearts. Press P or use the pause button to suspend a flight. Escape returns to the island. Flight is optional, including when reduced motion is enabled.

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
node --experimental-strip-types --test tests/*.test.mjs
pnpm build
PORTFOLIO_MODE=islands pnpm start
```

## How it works

- [Mode selection](src/lib/mode.ts) chooses an [experience](src/editions/portfolio.tsx). Each scene loads separately and shares the same profile and portfolio panels.
- [Profile](src/lib/profile.ts) holds my timeline and personal GitHub projects. [Page](src/app/page.tsx) renders the portfolio content server-side.
- [World](src/components/world.tsx) manages travel, keyboard and touch input, and accessible dialogs. [Sky Courier](src/components/courier.tsx) saves only the personal best score on the device.
- [Scene](src/components/scene.tsx) draws layered [weather and birds](src/lib/sky.ts) and [island details](src/lib/island.ts) with Canvas 2D. The artwork in public/art combines original generated islands with screenshots from my projects.
- [Soundscape](src/lib/audio.ts) mixes recorded loops and one-shot sounds on demand. See [recordings and credits](CREDITS.md).
- [Sky settings](src/components/controls.tsx) defaults to Hyderabad. With permission, the browser can use an approximate location for the session. Coordinates are rounded to one decimal place before leaving the device. The optional location clock uses the device time zone. Daylight is estimated from solar elevation independently of the network.
- [Forecast route](src/app/api/weather/route.ts) adapts the nearest hourly forecast from [MET Norway](https://api.met.no/weatherapi/locationforecast/2.0/documentation) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Symbols, wind, cloud cover and precipitation drive effects. Server requests are cached for an hour. Without a forecast, the sky follows daylight and defaults to a light breeze.

The weather route needs a Next.js server with outbound HTTPS. Deployment settings for Vercel and dFlow are included.

[Legacy portfolio and history](https://github.com/manikanta9176/portfolio-legacy)
