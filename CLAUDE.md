# Property site: conventions for Claude Code

- `reference/index.html` is the design source of truth. When unsure how something should look or behave, open it with `npx serve reference` and match it.
- All content lives in `content/property.ts`. Components never hard-code copy, photos, coordinates or colours that belong to the property.
- Computed figures (walk and bike minutes, distances) come only from `lib/geo.ts`, so the stats, map list and day scene always agree.
- Next.js App Router, TypeScript strict, Tailwind. No animation or UI libraries. Interactive parts are client components; everything else stays server-rendered.
- Photos use `next/image`. Originals are JPEGs in `public/images/` (see PHOTOS.md); never pre-convert them to WebP.
- The map image and the numbers in `property.area.map` belong together. Changing one means regenerating the other.
- Respect `prefers-reduced-motion`, keep 44px tap targets, and check 360px wide for horizontal overflow.
- Before calling a change done: `npm run build`, then screenshot the affected section at 390, 768 and 1366 wide and compare with the reference.
- British/Australian spelling in copy. No em dashes in copy.
