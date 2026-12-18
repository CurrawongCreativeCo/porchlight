# Photos: where each one goes

Put your originals in `public/images/` using the **exact file names** below, overwriting the placeholders. The site picks them up with no code changes.

## Export settings (skip Squoosh)

- **JPEG, sRGB, quality 82 to 85, long edge 2560 px** (the hero can be 3000 px). Lightroom or Photos export is fine.
- **Don't convert to WebP yourself.** Next.js `<Image>` on Vercel already resizes each photo per screen and serves WebP or AVIF to browsers that support it. Feeding it a WebP compresses the photo twice and softens it for no gain. A good JPEG in, and the optimiser does the rest.
- **Strip location data on export** (in Lightroom: Metadata, "Remove Location Info"). Phone photos can carry the GPS of the house.
- Keep each file under about 2 MB so the repo stays light.

A site with a few dozen photos is comfortably inside Vercel's free image limits. If you later host many properties, check Vercel's pricing page for its image optimisation limits.

## The list

| File | What it shows | Used in | Now |
|---|---|---|---|
| `hero.jpg` | Front of the house from the driveway, letterbox in shot | Hero, Front garden, "Walk to school" moment, gallery | Your photo |
| `front-deck-1.jpg` | Front deck, chairs and table, garden and street beyond | Front deck, gallery | Your photo |
| `front-deck-2.jpg` | Looking out through the front door to the deck | Front deck, "Coffee" moment, gallery | Your photo |
| `living-1.jpg` | Front living towards the dining area and stairs | Front living, Dining, "Window seat" moment, gallery | Your photo |
| `living-2.jpg` | Living and dining from the stairs | Front living, Dining, compare slider (left), gallery | Your photo |
| `living-3.jpg` | Front living from the hall | Front living | **Video still, replace** |
| `hall.jpg` | Down the hall to the open front door (portrait) | Hall, "Into the city" moment | Your photo |
| `kitchen-1.jpg` | Kitchen island with the back living room beyond | Kitchen, "Dinner" moment, gallery | **Video still, replace** |
| `kitchen-2.jpg` | Kitchen from the top of the stairs | Kitchen | **Video still, replace** |
| `back-living-1.jpg` | Back living, sliding glass along one side | Back living | **Video still, replace** |
| `back-living-2.jpg` | Back living towards the louvres | Back living, compare slider (right), gallery | **Video still, replace** |
| `back-living-3.jpg` | Louvres and the door to the outside stairs | Back living, gallery | **Video still, replace** |
| `back-deck-1.jpg` | Covered back deck, bench, lounge and table | Back deck, "Back deck" moment, gallery | Your photo |
| `back-deck-2.jpg` | Back deck dining, looking to the garden (portrait) | Back deck, gallery | Your photo |
| `back-deck-3.jpg` | Back deck lounge and steps | Back deck | **Video still, replace** |
| `rear.jpg` | Rear of the house from the lawn (portrait) | Back garden, "Weekend" moment, gallery | Your photo |
| `backyard.jpg` | The lawn from the outside stairs | Back garden | **Video still, replace** |
| `bedroom-main.jpg` | Main bedroom | Main bedroom, "Lights out" moment, gallery | Your photo |

## New photos to add

These rooms show "Photos coming soon" until you add them. Drop the files in, then list them in the room's `photos` array in `content/property.ts`, for example `photos: [{ src: "/images/bedroom-1.jpg", alt: "Bedroom 1 with windows on two sides" }]`.

| File | Room id in property.ts | Now |
|---|---|---|
| `bedroom-1.jpg` | `bed1` (green bedspread, windows on two sides) | Added |
| `bedroom-2.jpg` | `bed2` (kids' room with the loft bed) | Added |
| `bedroom-3.jpg` | `bed3` (opens to the front deck) | Added |
| `ensuite.jpg` (clawfoot bath) | `bath` | Added |
| `ensuite-2.jpg` (double vanity) | `bath` | Added |
| `bathroom.jpg` | `ensuite` | Added |
| `pantry.jpg` | `pantry` | Added |

Several photos per room are fine: add them as `-1`, `-2` and so on, and list each one. When you replace a video still, delete `still: true` from its entry so the "Still from the walkthrough" label disappears. Two more to consider: a sunset shot of the back deck and an evening shot with the lights on would suit the day section.

## Walkthrough video

`public/video/walkthrough.mp4`. If you shoot a new one, encode it with `scripts/encode-walkthrough.sh`, which removes GPS and sets frequent keyframes for instant seeking. Then ask Claude Code to re-time `walkthrough.segments` and `walkthrough.path` in `property.ts` from a contact sheet of the new clip. Also replace `public/video/walkthrough-poster.jpg` with its first frame.

## Map

`public/map/chelmer.webp` is OpenStreetMap data restyled to match the site. It's tied to the coordinates in `property.area.map`, so don't swap it for another image. For a commercial multi-property version, use a licensed map source (MapTiler, Mapbox or your own OpenStreetMap extract) rather than the public tile servers. `scripts/style-map.py` shows the recolouring.
