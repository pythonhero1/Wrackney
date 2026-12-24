# Wrackney, a concept hotel on a tidal island

**The sea comes up to your window.** Twice a day the only road to this hotel goes under water. You pull the tide up the glass yourself, and the room changes from sunset to deep green night.

> **This is a concept project.** The hotel, the island, the tide times and the prices are made up, and no booking is real. Designed and built by [Oderinde Stephen](https://oderindestephen.com) as a portfolio piece.

**Live site:** [wrackney.vercel.app](https://wrackney.vercel.app)

![A lamplit room with a stone bath. Through its arched window the word Wrackney stands half under the sea, and a seal swims past](docs/home.webp)

## What you can do

- **Pull the sea up the window.** Drag the handle, scroll, or use the arrow keys. The light in the room follows the water.
- **Switch the lamps off** and sit in the dark under the sea.
- **Walk through four rooms.** Choose a name. The lamps go down, and come up again in the next room.
- **Swing a lamp around the island.** It is carved in stone on a table. The slider fills the tray with real-looking water.
- **Visit five places** in full-screen close-ups of the model, each rising over the last like a tide.
- **Watch one sea fill four windows** as you scroll the rooms page.
- **Cross the road** from the parked car to the front door in one long picture, until the sea takes it.
- **Find supper by lamplight.** One lamp hangs over a dark table and shows you each dish.
- **Watch the road go under.** Move through tonight, hour by hour, with today's tide.
- **Book around the tide.** Every day in the calendar shows when the road is dry. The room you choose stays beside the form, with the sea at the height it will be when you arrive.
- **Take the light apart** on the "How it was made" page.
- **Listen to the sea.** The sound is made in the browser, off until you ask, and it goes dull as the water covers the window.

| High tide, lamps off | Choose a window |
| --- | --- |
| ![The same room in the dark, lit only by green water](docs/dark.webp) | ![The Pool Room: green tiles, two arches and the sea half way up](docs/rooms.webp) |
| **The Net Loft** | **The island on a table** |
| ![A loft with one round window and a rope nest](docs/loft.webp) | ![A stone model of the island in a tray of water, lit from one side](docs/island.webp) |
| **Five places on the model** | **One evening, four windows** |
| ![A close-up of four huts on stilts above dark water](docs/places.webp) | ![Four rooms side by side, each window half full of the same sea](docs/four.webp) |
| **Supper, by one lamp** | **Book around the sea** |
| ![A dark table with mussels and mackerel under one lamp](docs/table.webp) | ![The booking calendar beside the Lamp Room](docs/book.webp) |
| **The road at six** | **The road at one in the morning** |
| ![A stone road at sunset leading to a lit hotel](docs/road.webp) | ![The same road under water, with a lighthouse beam and a moon](docs/night.webp) |

![The whole way over at dusk, from a chapel and a red car, along a lamplit stone road, to the hotel on its rock](docs/crossing.webp)

![Four phone screens: the first room, the Causeway Room, the island and the road](docs/mobile.webp)

## How it works

**Every light is its own picture.** The scenes were modelled in Python and rendered in Blender, once for each lamp, candle and strip of window. The browser adds those pictures together, so switching a lamp off takes its light off the walls.

**The sea is live.** Nothing outside the windows was rendered beforehand. `src/engine/window.ts` works out the sky, waves, fish and seal for every point of the glass. The colour of the water then lights the room.

**One stage.** A single WebGL canvas sits behind every page and never reloads. `src/engine/engine.ts` loads a scene, fades it through darkness and eases every change.

**Three more scenes.** The island (`tray.ts`) and the road (`road.ts`) also saved the height of every point, so water knows where the ground is. The table (`table.ts`) was lit from twelve places and blends between them.

**One tide.** `src/lib/tide.ts` follows the real rhythm of 12 hours 25 minutes. The road, the calendar and the tide table all use it, so they can't disagree.

There is no 3D library and no animation library.

## Speed and access

- Every page is static. Words and a still picture come first, then the live scene fades in over it.
- Phones get their own framing and smaller pictures. If a device struggles, the scene lowers its detail. It rests when you scroll past it.
- With reduced motion on, the water stands still and changes are instant.
- If the graphics card gives up, the scene starts again with smaller pictures. If it still can't show the island, photographs take over and the lamp and tide keep working. Add `?check` to an address to see what the card reported.
- Without WebGL 2, each page keeps its still picture and everything else works.
- Everything works from the keyboard. Every page is checked with axe on desktop and phone sizes.

## Built with

[Next.js 16](https://nextjs.org), React 19, TypeScript, [Tailwind CSS 4](https://tailwindcss.com), WebGL 2 and [Blender](https://www.blender.org). Tested with Vitest, Playwright and axe. Fonts are Young Serif and Hanken Grotesk, both under the Open Font License.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). There are no accounts, keys or databases to set up.

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Builds and runs the finished site |
| `npm run lint` and `npm run typecheck` | Checks the code |
| `npm test` | Tests the tide and the booking sums |
| `npm run test:e2e` | Tests the built site in a real browser |
| `node scripts/island-photos.mjs` | Retakes the backup photographs of the island (port 3300 too) |
| `npm run posters` and `npm run screenshots` | Retakes the still pictures (needs the site running on port 3300) |

The Blender scripts are in `scripts/render`.
