import { property } from "@/content/property";
import { CompareSlider } from "@/components/CompareSlider";

const { intro, ui } = property;

export function Intro() {
  const [a, em, b] = intro.title;
  return (
    <section id="home" className="band bg-blush">
      <div className="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-[clamp(30px,5vw,80px)] max-[860px]:grid-cols-[minmax(0,1fr)]">
        <div>
          <h2>
            {a}
            <em>{em}</em>
            {b}
          </h2>
          <p className="lead">{intro.lead}</p>
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-7 gap-y-[18px]">
            {intro.columns.map((col) => (
              <div key={col.title}>
                <h3 className="mb-1 font-serif text-[26px] leading-[normal] font-normal text-flamet italic">{col.title}</h3>
                <ul>
                  {col.items.map((item) => (
                    <li key={item} className="border-t border-rule py-[9px]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="max-[860px]:row-start-1">
          <CompareSlider before={intro.compare.before} after={intro.compare.after} label={ui.intro.compareLabel} />
          <small className="mt-[10px] block text-[14px] text-soft">{ui.intro.compareHint}</small>
        </div>
      </div>
    </section>
  );
}
