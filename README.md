# Porchlight: 61 Harte Street, Chelmer

A property website built with Next.js and Tailwind CSS, hosted on Vercel. Every section renders from one content file, `content/property.ts`. The design follows the prototype in `reference/index.html`.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (must pass before deploying)
```

## Swap in the real photos

1. Export each photo as described in [PHOTOS.md](PHOTOS.md): JPEG, sRGB, quality 82 to 85, long edge 2560 px, with location data removed.
2. Save them into `public/images/` under the **exact file names** in the PHOTOS.md table. They replace the placeholders with no code changes.
3. If the photo replaces a still from the walkthrough, open `content/property.ts`, find the photo by its file name, and delete `still: true`. That removes the "Still from the walkthrough" label.
4. To add photos to a room that shows "Photos coming soon", add the file, then list it in that room's `photos` array:
   ```ts
   photos: [{ src: "/images/bedroom-1.jpg", alt: "Bedroom 1 with windows on two sides" }]
   ```
   For a portrait photo that shouldn't be cropped in the room viewer, add `fit: "contain"`.

Don't convert photos to WebP yourself. Next.js resizes each photo per screen and serves WebP or AVIF automatically.

## Add another property

1. Copy `content/property.ts` and change everything in it: address, facts, rooms, places, day moments, gallery, agents and the interface copy under `ui`. Text tokens such as `{walk:graceville-ss}` are replaced with walking or cycling minutes to that place, so they always agree with the map.
2. Supply the new property's own media:
   - **Photos** in `public/images/`.
   - **Walkthrough video**: encode it with `scripts/encode-walkthrough.sh`, then re-time `walkthrough.segments` and `walkthrough.path`.
   - **Map**: an image plus its tile numbers in `area.map`. The image and these numbers belong together; see PHOTOS.md.
3. Redraw the floor plan in `components/FloorPlan.tsx`. Each room is a `<g {...room("id")}>` whose id matches a room in the content file.
4. Point `app/page.tsx` and the components at the new file (they import `property` from `@/content/property`), or keep one property per repository.

Distances and travel times are computed in `lib/geo.ts`: straight-line distance x 1.3, at 80 m a minute walking and 250 m a minute cycling.

## Deploy to Vercel

1. Push this repository to GitHub (already done: `CurrawongCreativeCo/porchlight`).
2. In Vercel, choose **Add New → Project** and import the repository. The defaults are correct: framework Next.js, no build settings, no environment variables.
3. Click **Deploy**. Every push to `main` redeploys; pull requests get preview URLs.

The page is fully static. Vercel's image optimiser serves the photos, and Open Graph links use the production domain automatically.

## Checking changes

With `npx serve reference -l 4100` and `npm run dev -- -p 3100` running:

- `node qa/compare.mjs` screenshots the reference and the site at 390, 768 and 1366 px, in light and dark mode. It writes side-by-side images with a pixel diff to `qa/out/`.
- `node qa/interact.mjs` clicks through the plan, carousel, lightbox, walkthrough, map, day timeline and gallery, and checks for horizontal overflow at 360 px.

## Where things are

| Path | What it does |
|---|---|
| `content/property.ts` | All content and settings |
| `app/` | Layout (fonts, metadata), page, global tokens and styles |
| `components/` | One file per section, plus the client parts (map, tour, day scene, lightbox) |
| `lib/geo.ts`, `lib/color.ts`, `lib/scene.ts` | Map projection and travel times, colour maths, day-scene geometry |
| `reference/` | The original prototype (the design source of truth) |
| `scripts/` | Video encoding and map styling helpers |
