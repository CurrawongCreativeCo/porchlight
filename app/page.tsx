import { LightboxProvider } from "@/components/Lightbox";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Tour } from "@/components/Tour";
import { Neighbourhood } from "@/components/Neighbourhood";
import { DayScene } from "@/components/DayScene";

export default function Home() {
  return (
    <LightboxProvider>
      <Hero />
      <main>
        <Intro />
        <Tour />
        <Neighbourhood />
        <DayScene />
      </main>
    </LightboxProvider>
  );
}
