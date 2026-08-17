import "./globals.css";
import localFont from "next/font/local";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { COMPANY, PRODUCT, TAGLINE, LAUNCH_LABEL } from "@/lib/content";

// Fonts are bundled locally (SIL Open Font License) so the site never depends
// on a third-party font CDN — the same offline-first instinct as the pod.
const inter = localFont({
  src: "./fonts/Inter-latin-wght.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const bricolage = localFont({
  src: "./fonts/BricolageGrotesque-latin-opsz.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});
const jetbrains = localFont({
  src: "./fonts/JetBrainsMono-latin-wght.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${COMPANY} — ${PRODUCT}`,
    template: `%s — ${COMPANY}`,
  },
  description: `${TAGLINE} A solar-powered, fully offline, voice-first walk-in health-screening pod for places with no doctor and no reliable internet. Launching ${LAUNCH_LABEL}.`,
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: `${COMPANY} — ${PRODUCT}`,
    description: `${TAGLINE} Voice-first. Touchless. Private. Offline.`,
    type: "website",
    images: ["/og.svg"],
  },
};

export const viewport = {
  themeColor: "#0b0d0e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
