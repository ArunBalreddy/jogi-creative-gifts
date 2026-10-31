import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/content/catalog";
import { site } from "@/content/site";
import { FacebookIcon, InstagramIcon, PinIcon, WhatsAppIcon } from "./icons";

export default async function Footer({ categories, whatsapp }: { categories: Category[]; whatsapp: string }) {
  "use cache"; // the © year is read once per cached render
  return (
    <footer className="mt-auto bg-ink text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="inline-block">
            <Image src="/brand/logo-full.png" alt="JOGI Creative Gifts — Where Every Gift Tells a Story" width={1000} height={665} className="h-24 w-auto" />
          </div>
          <p className="mt-5 max-w-sm font-display text-xl italic text-white">“{site.tagline}”</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
            Customised gifts made by {site.owner} and team in Tandur — delivered all over India.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              { href: `https://wa.me/${whatsapp}`, label: "WhatsApp", Icon: WhatsAppIcon },
              { href: site.instagram, label: "Instagram", Icon: InstagramIcon },
              { href: site.facebook, label: "Facebook", Icon: FacebookIcon },
            ].map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener" aria-label={label} className="rounded-full border border-white/15 p-2.5 hover:border-gold hover:text-gold">
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop?c=${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Visit &amp; contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <a href={site.mapsUrl} target="_blank" rel="noopener" className="hover:text-white">
                {site.address.line}, {site.address.city}, {site.address.district} Dist., {site.address.state}
              </a>
            </li>
            <li className="flex gap-2">
              <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" className="hover:text-white">
                +{whatsapp.slice(0, 2)} {whatsapp.slice(2, 7)} {whatsapp.slice(7)} (WhatsApp only)
              </a>
            </li>
            <li>
              <Link href="/review" className="font-semibold text-gold hover:text-white">
                ★ Write a review
              </Link>
            </li>
            <li>
              AI videos &amp; editing:{" "}
              <a href={site.edits} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">
                @jogiedits03
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-white/45 sm:px-6">
          <p>© {new Date().getFullYear()} {site.name}, Tandur. All rights reserved.</p>
          <p>Prepaid orders only · No COD · Pan-India delivery</p>
        </div>
      </div>
    </footer>
  );
}
