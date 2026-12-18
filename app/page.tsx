import { LightboxProvider } from "@/components/Lightbox";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Tour } from "@/components/Tour";
import { Neighbourhood } from "@/components/Neighbourhood";
import { DayScene } from "@/components/DayScene";
import { Gallery } from "@/components/Gallery";
import { Enquire } from "@/components/Enquire";

/** Every section renders from content/property.ts, in the reference's order. */
export default function Home() {
  return (
    <LightboxProvider>
      <Hero />
      <main>
        <Intro />
        <Tour />
        <Neighbourhood />
        <DayScene />
        <Gallery />
      </main>
      <Enquire />
    </LightboxProvider>
  );
}
