import type { CSSProperties } from "react";
import { property, type PlaceCategory } from "@/content/property";
import { formatDistance, travelLabel, type GeoPlace } from "@/lib/geo";
import { fill } from "@/lib/text";

const area = property.area;
const ui = property.ui.area;
export const categoryColor = (c: PlaceCategory) => area.categories.find((x) => x.id === c)?.color ?? "#888";

/** Category pills and the list of places in the chosen category, nearest first. */
export function PlaceList({
  category,
  places,
  selected,
  onCategory,
  onPlace,
}: {
  category: PlaceCategory;
  places: GeoPlace[];
  selected: string;
  onCategory: (c: PlaceCategory) => void;
  onPlace: (id: string) => void;
}) {
  return (
    <div>
      <div role="group" aria-label={ui.categoriesLabel} className="mb-4 flex flex-wrap gap-2">
        {area.categories.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === category}
            onClick={() => onCategory(c.id)}
            style={{ "--c": c.color } as CSSProperties}
            className="inline-flex min-h-11 items-center gap-[9px] rounded-full border-0 bg-[#ffffff17] px-[18px] font-semibold text-white aria-pressed:bg-white aria-pressed:text-teal"
          >
            <i className="h-[11px] w-[11px] rounded-full bg-(--c)" />
            {c.label}
          </button>
        ))}
      </div>
      <div className="grid gap-[2px]">
        {places.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === selected}
            onClick={() => onPlace(p.id)}
            style={{ "--c": categoryColor(p.category) } as CSSProperties}
            className="grid w-full grid-cols-[14px_minmax(0,1fr)_auto] items-center gap-x-[14px] gap-y-1 rounded-2xl border-0 bg-transparent px-[14px] py-3 text-left text-inherit hover:bg-[#ffffff12] aria-pressed:bg-[#ffffff22]"
          >
            <i className="h-3 w-3 rounded-full bg-(--c) shadow-[0_0_0_2px_#fff]" />
            <b className="font-semibold">{p.name}</b>
            <em className="text-right font-semibold whitespace-nowrap not-italic">
              {formatDistance(p.distance)}
              <span className="block text-[13px] font-normal text-[#c3dbd7]">
                {fill(ui.about, { how: travelLabel(p.distance) })}
              </span>
            </em>
            <small className="col-[2/4] text-[14px] text-[#c3dbd7]">{p.note}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
