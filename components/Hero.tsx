import Image from "next/image";
import { property } from "@/content/property";
import { fill } from "@/lib/text";
import { PlayWalkthroughLink } from "@/components/PlayWalkthroughLink";

const { address, facts, hero, ui } = property;

export function Hero() {
  return (
    <header className="relative h-[min(100svh,980px)] min-h-[600px] overflow-hidden bg-teal text-white">
      <Image
        src={hero.src}
        alt={hero.alt}
        fill
        preload
        fetchPriority="high"
        // cover-fit 3:2 photo: below a 3:2 viewport it is height-bound, so 1.5x the height wide
        sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
        className="animate-kb object-cover object-[50%_28%] max-[780px]:object-[60%_30%]"
      />
      {/* gradient overlay (the reference's .hero::after) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,#06201f80_0,#06201f00_22%,#06201f00_40%,#06201fe8_100%)] max-[780px]:bg-[linear-gradient(180deg,#06201f80_0,#06201f00_18%,#06201f30_34%,#06201ff0_66%)]"
      />

      <div className="absolute inset-x-0 top-0 z-[2] flex items-center justify-between gap-4 px-[max(18px,4vw)] py-4">
        <a href="#" className="font-serif text-[28px] leading-[normal] font-normal text-white no-underline">
          {ui.wordmark}
        </a>
        <nav aria-label={ui.nav.label} className="flex items-center gap-1">
          {ui.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-[14px] py-[10px] font-medium text-white no-underline hover:bg-[#ffffff26] max-[780px]:hidden"
            >
              {link.label}
            </a>
          ))}
          {/* In the reference, `.top nav a` also reaches this button: weight 500 and the translucent hover. */}
          <a href="#enquire" className="btn ml-2 min-h-[46px] px-[22px] font-medium hover:bg-[#ffffff26]">
            {ui.nav.enquire}
          </a>
        </nav>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[2] pb-[clamp(28px,5vw,64px)]">
        <div className="wrap grid gap-[22px]">
          <h1 className="text-[clamp(60px,10vw,140px)] [text-shadow:0_2px_30px_#06201f80]">
            {address.street}{" "}
            <em className="mt-[.1em] block text-[.42em] tracking-[0] text-[#ffe3d3]">
              {fill(ui.hero.place, { suburb: address.suburb, city: address.city })}
            </em>
          </h1>
          <div className="flex flex-wrap gap-[10px]">
            {facts.map((f) => (
              <span
                key={f.label}
                className="inline-flex items-baseline gap-[7px] rounded-full bg-[#06201f80] px-4 py-[9px] text-[15px] shadow-[inset_0_0_0_1px_#ffffff40] backdrop-blur-[10px]"
              >
                <b className="text-[19px]">{f.value}</b> {f.label}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <a className="btn" href="#tour">
              {ui.hero.tour}
            </a>
            <PlayWalkthroughLink
              href="#grid"
              className="btn bg-[#ffffff1f] shadow-[inset_0_0_0_1.5px_#ffffffc0] backdrop-blur-[8px]"
            >
              {ui.hero.walkthrough}
            </PlayWalkthroughLink>
          </div>
        </div>
      </div>
    </header>
  );
}
