import { LightboxProvider } from "@/components/Lightbox";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Tour } from "@/components/Tour";

export default function Home() {
  return (
    <LightboxProvider>
      <Hero />
      <main>
        <Intro />
        <Tour />
      </main>
    </LightboxProvider>
  );
}
