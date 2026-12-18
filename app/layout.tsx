import type { Metadata, Viewport } from "next";
import { Figtree, Instrument_Serif } from "next/font/google";
import { property } from "@/content/property";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

/** Vercel sets this automatically on every deployment; locally we fall back to the dev server. */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = productionHost ? `https://${productionHost}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: property.meta.title,
  description: property.meta.description,
  openGraph: {
    type: "website",
    locale: property.meta.locale,
    title: property.meta.title,
    description: property.meta.description,
    images: [{ url: property.hero.src, alt: property.hero.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: property.meta.title,
    description: property.meta.description,
    images: [property.hero.src],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f4b4a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${figtree.variable} ${instrumentSerif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
