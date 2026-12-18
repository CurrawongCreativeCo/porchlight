import { property } from "@/content/property";

const { enquire } = property;
/** The reference's `.ag a`: it also reaches the listing link in the office line. */
const link =
  "mr-[18px] inline-flex min-h-11 items-center font-semibold text-white underline decoration-[#ffffff80] underline-offset-4";

export function Enquire() {
  const [a, em] = enquire.title;
  return (
    <footer id="enquire" className="band bg-flame text-white">
      <div className="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[clamp(30px,5vw,80px)] max-[860px]:grid-cols-[minmax(0,1fr)]">
        <div>
          <h2>
            {a}
            <em>{em}</em>
          </h2>
          <p className="lead text-[#ffe1d6]">{enquire.lead}</p>
          <dl className="mt-8 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-7 gap-y-[22px]">
            {enquire.details.map((d) => (
              <div key={d.label}>
                <dt className="text-[15px] text-[#ffd5c6]">{d.label}</dt>
                <dd className="text-[20px] font-semibold">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid content-start gap-[14px]">
          {enquire.agents.map((ag) => (
            <div key={ag.email} className="rounded-[22px] bg-[#ffffff1c] px-[26px] py-6">
              <h3 className="font-serif text-[32px] leading-[normal] font-normal">{ag.name}</h3>
              <p className="text-[#ffe1d6]">{ag.role}</p>
              <a className={link} href={`tel:${ag.tel}`}>
                {ag.phone}
              </a>
              <a className={link} href={`mailto:${ag.email}`}>
                {ag.email}
              </a>
            </div>
          ))}
          <p className="text-[15px] text-[#ffe1d6]">
            {enquire.office}{" "}
            <a className={link} href={enquire.listingUrl}>
              {enquire.listingLabel}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
