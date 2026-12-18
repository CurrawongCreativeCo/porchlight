import Image from "next/image";
import { property } from "@/content/property";
import { fill } from "@/lib/text";
import { LightboxButton } from "@/components/Lightbox";

const { gallery, ui } = property;
const photos = gallery.map(({ src, alt }) => ({ src, alt }));

/** A dense four-column grid; "w" tiles span two columns, "t" tiles two rows. */
export function Gallery() {
  return (
    <section id="gallery" className="band">
      <div className="wrap">
        <h2>{ui.gallery.title}</h2>
        <div className="mt-[34px] grid grid-flow-dense auto-rows-[clamp(150px,17vw,230px)] grid-cols-[repeat(4,minmax(0,1fr))] gap-3 max-[700px]:auto-rows-[150px] max-[700px]:grid-cols-[repeat(2,minmax(0,1fr))]">
          {gallery.map((g, i) => {
            const wide = g.span.includes("w");
            const tall = g.span.includes("t");
            return (
              <LightboxButton
                key={`${g.src}-${i}`}
                photos={photos}
                index={i}
                label={fill(ui.gallery.open, { alt: g.alt })}
                className={`group relative overflow-hidden rounded-[20px] border-0 bg-blush p-0 ${wide ? "col-span-2" : ""} ${tall ? "row-span-2" : ""}`}
              >
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes={wide ? "(max-width: 700px) 100vw, (max-width: 1260px) 50vw, 630px" : "(max-width: 700px) 50vw, (max-width: 1260px) 25vw, 315px"}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </LightboxButton>
            );
          })}
        </div>
      </div>
    </section>
  );
}
