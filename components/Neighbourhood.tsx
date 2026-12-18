import { property } from "@/content/property";
import { areaStats } from "@/lib/geo";
import { AreaMap } from "@/components/AreaMap";

const area = property.area;

export function Neighbourhood() {
  const [a, em] = area.title;
  return (
    <section id="area" className="band bg-teal text-[#eef6f4]">
      <div className="wrap">
        <h2>
          {a}
          <em className="text-[#ffc9b4]">{em}</em>
        </h2>
        <p className="lead text-[#bcd6d2]">{area.lead}</p>
        <div className="mt-10 mb-11 grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[18px] max-[900px]:grid-cols-[repeat(2,minmax(0,1fr))]">
          {areaStats().map((s) => (
            <div key={s.label} className="border-t border-[#ffffff38] pt-[14px]">
              <b className="block font-serif text-[clamp(44px,5vw,66px)] leading-none font-normal text-white">{s.value}</b>
              <span className="text-[15px] text-[#bcd6d2]">{s.label}</span>
            </div>
          ))}
        </div>
        <AreaMap />
        <p className="mt-6 max-w-[72ch] text-[14px] text-[#a9c7c2]">{area.note}</p>
      </div>
    </section>
  );
}
