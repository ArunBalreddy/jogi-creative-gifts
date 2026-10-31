import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans_Telugu, Plus_Jakarta_Sans } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT"] });
const telugu = Noto_Sans_Telugu({ variable: "--font-telugu", subsets: ["telugu"], weight: ["400", "600"] });

export const viewport: Viewport = { themeColor: "#fbf6ee", viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Customised Photo Frames & Gifts in Tandur`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ["/products/crystal-frame.jpg"],
    locale: "en_IN",
    type: "website",
  },
};

// Tells search engines what and where the shop is (rich results, Maps).
const structuredData = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  url: site.url,
  image: `${site.url}/products/crystal-frame.jpg`,
  logo: `${site.url}/brand/logo-full.png`,
  telephone: `+${site.whatsapp}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.line,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    addressCountry: "IN",
  },
  areaServed: "IN",
  sameAs: [site.instagram, site.facebook],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jakarta.variable} ${fraunces.variable} ${telugu.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        {children}
      </body>
    </html>
  );
}
