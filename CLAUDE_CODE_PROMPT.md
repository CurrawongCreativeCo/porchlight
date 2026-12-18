# Prompt for Claude Code

Copy everything below the line into Claude Code, run from the folder you unzipped this kit into.

---

Build a Next.js + Tailwind CSS property website for **61 Harte Street, Chelmer**, to be hosted on Vercel. It must look and behave exactly like the working prototype in `reference/index.html`.

## What's in this folder

- `reference/index.html` plus its images, map and video: the finished design as one HTML file. **This is the source of truth** for every colour, size, spacing value, animation and behaviour. Run it with `npx serve reference` and keep it open beside the new site.
- `content/property.ts`: all the content and settings (rooms, photos, places, walkthrough route, day moments, sky colours, gallery, agents), already typed. Render everything from this file. Don't hard-code copy in components.
- `public/`: images, video and map in their final locations. The photos are placeholders that the owner will replace with originals of the same name.
- `PHOTOS.md`: which file goes where. `scripts/`: video encoding and map styling helpers.

## Stack

- Latest stable Next.js with the App Router, TypeScript (strict) and Tailwind CSS, scaffolded with `create-next-app` into this folder. Keep `reference/`, `content/`, `public/`, `scripts/` and the docs.
- Tailwind for layout and spacing. Put colour tokens and anything Tailwind can't express (the `light-dark()` colour pairs, keyframes, `@property`) in `app/globals.css`, and expose them through the Tailwind theme.
- Fonts through `next/font/google`: **Instrument Serif** (400, normal and italic) for headings and **Figtree** (400, 500, 600, 700) for body text. Use them via CSS variables in the theme.
- Photos through `next/image` with correct `sizes`. The hero uses `priority`. The map basemap is a plain `<img>`, because it's transformed for zoom and pan.
- **Don't add animation or UI libraries.** Port the prototype's vanilla JavaScript into React hooks and client components. Server components by default; `"use client"` only where needed.
- Static output that deploys to Vercel with zero config. No environment variables or external APIs.

## Structure

```
app/layout.tsx            fonts, metadata, Open Graph image (the hero photo)
app/page.tsx              renders the sections in order from content/property.ts
app/globals.css           tokens, light-dark pairs, keyframes, reduced motion
components/Hero.tsx
components/Intro.tsx            + CompareSlider.tsx (client)
components/Tour.tsx             (client) + FloorPlan.tsx + PhotoReel.tsx + Walkthrough.tsx
components/Neighbourhood.tsx    + AreaMap.tsx (client) + PlaceList.tsx
components/DayScene.tsx         (client) + Landscape.tsx + Sky.tsx
components/Gallery.tsx          + Lightbox.tsx (client, shared with the tour)
components/Enquire.tsx
lib/geo.ts                Web Mercator projection, distance, walk and bike minutes, {walk:id}/{bike:id} tokens
lib/color.ts              hex mixing, luminance, sky interpolation
```

## Design tokens (copy exact values from the reference `:root`)

- Background `#fffdfa` (dark `#0d1a1a`), ink `#10302f` (dark `#eef4f2`), soft text `#4a6362` (dark `#a9bdbb`), line `#e6d9cf`.
- River teal `#0f4b4a`. Blush `#fbe9df` (dark `#172423`). Poinciana flame `#c8401f`, with text flame `#b8391a` (dark `#ff8f6e`).
- Floor plan: honey floors `#f6dcc0`, decks `#e3b78d`, lawn `#c3dca8`, walls `#163837`.
- Headings: Instrument Serif 400, line-height 0.98, tracking -0.01em. h2 `clamp(42px, 5.6vw, 72px)`, hero h1 `clamp(60px, 10vw, 140px)`. Italic `<em>` spans are part of the look.
- Body: Figtree 17px / 1.6. Section padding `clamp(60px, 9vw, 128px)`. Content max width 1260px, side gutter `max(18px, 4vw)`.
- Radii: buttons and chips fully rounded. Photo stages 26px, map and compare slider 28px, gallery tiles 20px.
- Dark mode follows `prefers-color-scheme`, as the reference does with `light-dark()`.

## Sections (match the reference for each)

1. **Hero**: full-height photo with a slow zoom-out on load (18s), gradient overlay, the nav (wordmark, section links, Enquire button; links hide below 780px), a big title with an italic suburb line, glass fact chips, and two buttons. "Play the walkthrough" switches the tour to walkthrough mode, scrolls to it and starts playing.
2. **Intro**: blush band, two feature columns, and the before/after **compare slider** (an `input type=range` over two stacked images using `clip-path`, with a round handle).
3. **Tour**: floor plan SVG beside a sticky viewer, with Photos and Walkthrough tabs.
   - Copy the floor plan SVG markup **verbatim** from the reference into `FloorPlan.tsx`, including the walls, windows, doors, fixtures and the generated stairs and windows. Rooms are `<g class="r" data-r="id">`. Rooms with photos get the honey fill; the selected room is flame. Rooms are keyboard-focusable buttons.
   - Photo reel: a native horizontal scroll-snap carousel with previous/next buttons and arrow keys, a "1 of 3, Still from the walkthrough" counter, and tap to open the lightbox. Rooms with no photos show a crop of the plan (`planBox`) and "Photos coming soon".
   - Walkthrough: muted, playsInline video. **Fetch the whole MP4 into a Blob and play from an object URL** so seeking is instant, showing "Loading the walkthrough, 2.4 MB" progress, with a fallback to the plain URL. Play/Pause/Replay, a seek slider, and a Slow/Medium/Fast speed button (0.4/0.7/1, default Slow). A dotted route and a marker move along `walkthrough.path` in sync, and the current room highlights from `segments`. In walkthrough mode, tapping a room seeks to its `walkthroughAt`. Queue seeks while one is in progress, as the reference does.
   - Below 640px: the viewer sticks to the top full-width, and in walkthrough mode the plan shrinks to fit under it with labels hidden and a bigger marker. Copy those media rules exactly.
4. **Neighbourhood**: teal band, four large stats (computed from places), the **map**, category pills and the place list.
   - Map: the basemap image, with an SVG overlay drawn in JS at the container's pixel size (redrawn by a ResizeObserver). Overlay: the railway (white casing plus a dashed line), italic serif suburb labels, walking rings (5, 10, 20 min, with radius = minutes x 80 / 1.3 metres) around the house, a dotted line from the house to the selected place, place dots (the active category is large, others small and faded), a City pointer at the edge of the map toward the CBD with its distance, a house marker, and label pills. **Projection**: Web Mercator pixel = ((lon+180)/360 x 2^15 - tileX0) x 256, and the same for y with `tileY0`, using the values in `property.area.map`.
   - Zoom buttons (1x to 3x, centring on the midpoint between the house and the selected place) and pointer-drag panning when zoomed, clamped to the image. A smooth transform transition, off while dragging. `touch-action: pan-y` at 1x so the page still scrolls on phones.
   - The list sorts by distance and shows distance plus "about 5 min walk" (or minutes by bike over 1.6 km). Walk = distance x 1.3 / 80 m per min. Bike = distance x 1.3 / 250. Selecting from the list or a dot updates both.
5. **A day at 61 Harte**: the showpiece, so port it carefully from the reference.
   - The section is `8 x 78svh + 100svh` tall with a sticky 100svh stage. Scroll progress maps to an hour (`startHour` to `endHour`) through the eight moments, evenly spaced with ease-in-out between them. Use `getBoundingClientRect()` inside a `requestAnimationFrame`-throttled scroll handler.
   - The sky gradient interpolates the `day.sky` keyframes. A sun moves along an arc (rising at hour 5.0, setting at hour 18.9), warming at golden hour. Clouds drift with the hour and fade at night. Stars and a moon fade in at night. Text switches between dark and white by sky luminance.
   - The illustrated landscape (`Landscape.tsx`) has hills, a treeline, a poinciana tree with layered canopy, a palm, and the Queenslander (battens, weatherboards, gable with finial and vent, awning window, verandah with balusters, stairs, sage door). Copy the SVG geometry from the reference, including the seeded random treeline, canopy and stars (seed 7, the same generator) so it renders identically. Each element's colour = mix(day, night, nightAmount x 0.92), after warming the day colour at golden hour. The windows glow from dusk, with a radial halo.
   - Copy: kicker, a huge clock ("6:30 am"), an italic title, text with computed distance tokens, and a chip. A tilted photo card crossfades between two stacked images. The text fades out and in on change.
   - Time buttons along the bottom scroll smoothly to each moment. A "Scroll to move through the day" hint fades after the start. Copy the mobile layout rules exactly.
6. **Gallery**: a dense four-column grid with wide and tall tiles, and a shared lightbox (`<dialog>`) with previous/next, arrow keys and backdrop click to close.
7. **Enquire**: flame band, details grid, agent cards (tel and mailto links with the number visible as text), office line and the listing link.

## Rules

- Every visible string comes from `content/property.ts`. Computed numbers (walk and bike minutes) use `lib/geo.ts`, so the map, stats and day text always agree.
- Accessibility as in the reference: alt text, aria-pressed and aria-current, keyboard support on plan rooms and the carousel, focus-visible rings in flame, 44px minimum targets, live regions on the room description and the day copy.
- `prefers-reduced-motion`: no hero zoom, no smooth scrolling, no crossfades.
- No horizontal overflow at 360px.
- Keep the map attribution visible.

## Done means

1. `npm run build` passes with no type or lint errors.
2. Use Playwright to screenshot the reference (`npx serve reference`) and the new site (`npm run dev`) at **390x844, 768x1024 and 1366x860**: every section, map zoomed in, and day moments 1, 4, 6 and 8. Compare them side by side and fix every visible difference before you finish. Light and dark mode.
3. Click through and confirm: every plan room selects, the carousel and lightbox work, the walkthrough loads, plays, seeks and moves the marker, map categories, list, zoom and drag all work, and the day timeline jumps to each moment.
4. Lighthouse on the production build: Performance 90+ on mobile, Accessibility 100.
5. Write a short README explaining how to swap photos (see PHOTOS.md), how to add a property by copying `content/property.ts`, and how to deploy to Vercel.

Work in this order: scaffold and tokens, then the data plumbing and `lib/`, then sections top to bottom, then screenshot comparison, then fixes. Commit after each section.
