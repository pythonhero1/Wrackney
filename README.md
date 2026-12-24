# Wrackney, a concept hotel on a tidal island

**A hotel the sea lets you into.** Twice a day a road comes up out of the water. Everything on this site, from the view to the dinner menu to the booking form, follows the tide.

> **This is a concept project.** The hotel, the island, the tide times and the prices are made up, and no booking is real. Designed and built by [Oderinde Stephen](https://oderindestephen.com) as a portfolio piece.

![The Wrackney home page at morning, dusk and night: a small green island with a white hotel and a lighthouse, and a road that the sea covers](docs/home.webp)

## The idea

Hotel sites usually ask for dates first and tell you about the place later. Wrackney has one rule no guest can change: you can only arrive when the sea is low. So the tide became the main control. One 3D island sits behind every page and never reloads. You move the time, and the water, the light and the words all follow.

## What you can do

- **Walk to the island by scrolling.** The road is dry at noon, the water closes behind you at sunset, and the hotel lights are on when you reach the door.
- **Move the tide** with the clock at the bottom of every page. Drag it, use the arrow keys, or press play.
- **Fly between pages.** Links don't cut to a new picture. The camera leaves one place and travels to the next.
- **Choose a room by its window.** Labels are pinned to the real buildings. Pick one and you fly in through the glass. The sea outside stays live, and the room changes from day to night.
- **Visit four places**, each at the right tide: the pool at low water, the huts and the boat at high water, the lighthouse after dark.
- **Watch dinner change.** High-tide supper rises over the low-tide plate like water.
- **Book around the sea.** Every day in the calendar shows when the road is dry. The form tells you when to cross, adds up the stay, and ends with a crossing ticket.
- **Take the island apart** on the "How it was made" page.
- **Listen to the sea**, if you want to. The sound is made in the browser and is off until you ask.

| Choose a window | Through the window |
| --- | --- |
| ![The island at dusk with labels pinned to four rooms](docs/rooms.webp) | ![The Pool Room, with the live sea behind two arched windows](docs/room.webp) |
| **Dinner follows the tide** | **Book around the sea** |
| ![The table page, with one plate rising over another](docs/table.webp) | ![The booking calendar, with a tide bar on every day](docs/book.webp) |

![Four phone screens: the home page, the crossing, a room and the booking form](docs/mobile.webp)

## How it works

**The island.** It was modelled in Python and rendered in Blender from thirteen places, by day and by night. For each picture Blender also saved how high and how far away every point is. `src/lib/world.ts` uses the distances to rebuild each picture as a solid surface, so the camera can leave it and fly into the next. At rest you see the rendered picture itself.

**The sea.** No picture contains any water. For every pixel, `src/lib/shaders.ts` checks if the ground is lower than the sea. If it is, it adds water of that depth, with waves, foam, reflections and the shadow of the boat. The sky, the stars and the lighthouse beam are drawn there too.

**The tide.** `src/lib/tide.ts` is one short set of functions based on the real 12 hour 25 minute rhythm. The sea, the menu, the calendar and the tide table all call it, so they can't disagree.

**The rooms.** The window glass is transparent, so the live sea shows through.

There is no 3D library and no animation library.

## Speed and access

- Every page is static. Words and a still picture come first, and the 3D starts when the browser is free.
- Phones get smaller pictures. If a device struggles, the sea lowers its own resolution. It stops drawing when the page covers it.
- With reduced motion turned on, the camera cuts instead of flying and the water stands still.
- Without WebGL 2, each page keeps its still picture and everything else works.
- The tide clock, calendar and form work with a keyboard and a screen reader. Every page is checked with axe on desktop and phone sizes.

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
| `npm run posters` and `npm run screenshots` | Retakes the still pictures (needs the site running on port 3300) |

The Blender scripts are in `scripts/render`.
