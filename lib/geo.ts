/**
 * Geography for the neighbourhood map, stats and day text.
 * Every distance and travel time on the site comes from here, so they always agree.
 */
import { property, type Place, type PlaceCategory } from "@/content/property";
import { fill } from "@/lib/text";

export type LatLng = [number, number];
export type XY = [number, number];

const area = property.area;
const map = area.map;
const ui = property.ui.area;

/** Web Mercator: latitude and longitude to pixels in the basemap's 1024 px space. */
export function project([lat, lon]: LatLng): XY {
  const n = 2 ** map.zoom;
  const x = ((lon + 180) / 360) * n;
  const y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  return [(x - map.tileX0) * 256, (y - map.tileY0) * 256];
}

export const HOME_XY = project(area.home);

/** Straight-line distance from the house in metres. */
export function distanceFromHome(latLng: LatLng): number {
  const [x, y] = project(latLng);
  return Math.hypot(x - HOME_XY[0], y - HOME_XY[1]) * map.metresPerPx;
}

/** Walking at 80 m a minute, with 1.3x for streets not being straight lines. */
export const walkMinutes = (metres: number) => Math.max(1, Math.round((metres * 1.3) / 80));
/** Cycling at 250 m a minute, with the same 1.3x detour factor. */
export const bikeMinutes = (metres: number) => Math.max(1, Math.round((metres * 1.3) / 250));
/** Beyond this distance the list quotes bike minutes instead of walking. */
export const WALK_LIMIT_M = 1600;
/** Radius of a walking ring, in basemap pixels. */
export const ringRadiusPx = (minutes: number) => (minutes * 80) / 1.3 / map.metresPerPx;

export function formatDistance(metres: number): string {
  return metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`;
}

/** "5 min walk", or "8 min by bike" past WALK_LIMIT_M. */
export function travelLabel(metres: number): string {
  return metres < WALK_LIMIT_M
    ? fill(ui.walk, { n: walkMinutes(metres) })
    : fill(ui.bike, { n: bikeMinutes(metres) });
}

export type GeoPlace = Place & { xy: XY; distance: number };

export const PLACES: GeoPlace[] = area.places.map((p) => ({
  ...p,
  latLng: p.latLng as LatLng,
  xy: project(p.latLng as LatLng),
  distance: distanceFromHome(p.latLng as LatLng),
}));

export function placeById(id: string): GeoPlace {
  const place = PLACES.find((p) => p.id === id);
  if (!place) throw new Error(`Unknown place "${id}" in content/property.ts`);
  return place;
}

/** Places in a category, nearest first. */
export function placesIn(category: PlaceCategory): GeoPlace[] {
  return PLACES.filter((p) => p.category === category).sort((a, b) => a.distance - b.distance);
}

/** Replace {walk:id} and {bike:id} tokens with minutes to that place. */
export function fillTravelTokens(text: string): string {
  return text.replace(/\{(walk|bike):([\w-]+)\}/g, (_, mode: string, id: string) => {
    const d = placeById(id).distance;
    return String(mode === "walk" ? walkMinutes(d) : bikeMinutes(d));
  });
}

/** The four stat tiles: fixed text, or minutes computed from a place. */
export function areaStats(): { value: string; label: string }[] {
  return area.stats.map((s) => {
    if ("fixed" in s && s.fixed) return { value: s.fixed, label: s.label };
    const d = placeById(s.place!).distance;
    const n = s.compute === "bike" ? bikeMinutes(d) : walkMinutes(d);
    return { value: fill(ui.minutes, { n }), label: s.label };
  });
}

export const CITY_XY = project(area.city.latLng);
export const CITY_DISTANCE = distanceFromHome(area.city.latLng);
