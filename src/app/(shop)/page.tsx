import Image from "next/image";
import Link from "next/link";
import { GiftIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import ReviewCards, { Stars } from "@/components/ReviewCards";
import { BUDGETS, OCCASIONS, RECIPIENTS } from "@/content/catalog";
import { faqs, site, steps } from "@/content/site";
import { getCatalog, visible } from "@/lib/catalog";
import { fromPrice, rupees } from "@/lib/shop";

const marquee = ["Birthdays", "Weddings", "Anniversaries", "Raksha Bandhan", "Baby milestones", "Parents' day", "Return gifts", "Corporate gifts"];

export default async function Home() {
  const catalog = await getCatalog();
  const products = visible(catalog);
  const featured = (products.some((p) => p.featured) ? products.filter((p) => p.featured) : products).slice(0, 8);
  const offerProduct = products.find((p) => p.slug === catalog.settings.offer.productSlug);
  const ai = products.find((p) => p.category === "ai-videos");
  const hero = catalog.settings.hero;
  // The three photo cards chosen in /admin → Home page; any missing ones are filled with other products' photos.
  const chosen = hero.cards
    .map((c) => {
      const p = products.find((x) => x.slug === c.product);
      const image = c.image || p?.images[0];
      return image ? { key: `${c.product}-${image}`, image, caption: c.caption || p?.name || "", href: p ? `/product/${p.slug}` : "/shop" } : null;
    })
    .filter((c): c is NonNullable<typeof c> => !!c);
  const fillers = products
    .filter((p) => p.images[0] && !chosen.some((c) => c.href === `/product/${p.slug}`))
    .map((p) => ({ key: p.slug, image: p.images[0], caption: p.name, href: `/product/${p.slug}` }));
  const heroPrints = [...chosen, ...fillers].slice(0, 3);
  const wa = catalog.settings.whatsapp;
  const occasions = OCCASIONS.filter((o) => products.some((p) => p.occasions?.includes(o.slug)));
  const recipients = RECIPIENTS.filter((r) => products.some((p) => p.recipients?.includes(r.slug)));
  const budgets = BUDGETS.map((b) => ({ b, n: products.filter((p) => (fromPrice(p) ?? Infinity) <= b).length })).filter((x) => x.n > 0);
  const reviews = catalog.reviews;
  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;

  return (
    <>
      {/* ── Hero ── */}
      <section className="confetti relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[1.05fr_1fr] md:pb-24 md:pt-20">
          <div>
            {hero.eyebrow && (
              <p className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-teal-deep">
                <PinIcon className="h-3.5 w-3.5" /> {hero.eyebrow}
              </p>
            )}
            <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              {hero.title} {hero.titleAccent && <span className="italic text-teal">{hero.titleAccent}</span>}
            </h1>
            {hero.text && <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{hero.text}</p>}
            {hero.telugu && (
              <p lang="te" className="mt-3 text-[15px] text-plum">
                {hero.telugu}
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="rounded-full bg-ink px-7 py-3.5 font-semibold text-white transition-colors hover:bg-teal-deep">
                Shop gifts
              </Link>
              <a
                href={`https://wa.me/${wa}?text=${encodeURIComponent("Hi JOGI Creative Gifts! I'd like a customised gift.")}`}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 rounded-full border-2 border-wa px-6 py-3 font-semibold text-wa transition-colors hover:bg-wa hover:text-white"
              >
                <WhatsAppIcon /> Order on WhatsApp
              </a>
            </div>
            {hero.stats.length > 0 && (
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 text-sm">
                {hero.stats.map((st, i) => (
                  <div key={i}>
                    <dt className="whitespace-nowrap font-display text-xl font-semibold text-ink sm:text-2xl">{st.value}</dt>
                    <dd className="mt-0.5 text-xs text-muted">{st.label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="relative mx-auto h-[420px] w-full max-w-[460px] sm:h-[520px]">
            {heroPrints.map((p, i) => {
              const place = [
                "left-[4%] top-[6%] w-[54%] [--r:-6deg]",
                "right-[2%] top-0 w-[46%] [--r:5deg] [animation-delay:-2s]",
                "bottom-0 left-[26%] w-[50%] [--r:-1deg] [animation-delay:-4s]",
              ][i];
              return (
                <Link
                  key={p.key}
                  href={p.href}
                  className={`print float absolute block rounded-2xl bg-white p-2 pb-9 ${place}`}
                  style={{ zIndex: i === 2 ? 3 : i + 1 }}
                >
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-xl">
                    <Image src={p.image} alt={p.caption} fill priority sizes="(min-width: 768px) 260px, 50vw" className="object-cover" />
                  </span>
                  <span className="absolute inset-x-3 bottom-2 truncate text-center font-display text-sm italic text-muted">{p.caption}</span>
                </Link>
              );
            })}
            {hero.badge && (
              <span className="absolute -right-2 bottom-16 z-10 rotate-6 rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink shadow-lg sm:right-0">
                {hero.badge}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Occasions marquee ── */}
      <div className="overflow-hidden border-y border-line bg-plum py-3 text-white" aria-label="Gifts for every occasion">
        <div className="marquee flex w-max gap-10 whitespace-nowrap text-sm font-medium">
          {[...marquee, ...marquee].map((o, i) => (
            <span key={i} className="flex items-center gap-10" aria-hidden={i >= marquee.length}>
              {o} <span className="text-gold">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Categories ── */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionTitle eyebrow="Shop by category" title="Find the perfect gift" />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {catalog.categories.map((c) => {
            const count = products.filter((p) => p.category === c.slug).length;
            if (!count) return null;
            return (
              <Link key={c.slug} href={`/shop?c=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-sand sm:aspect-[5/4]">
                {c.image && (
                  <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                  <span className="block font-display text-xl font-semibold sm:text-2xl">{c.name}</span>
                  <span className="mt-1 hidden text-sm text-white/80 sm:block">{c.blurb}</span>
                  <span className="mt-2 inline-block text-xs font-semibold text-gold">
                    {count} {count === 1 ? "gift" : "gifts"} →
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>


      {/* ── Occasion / person / budget ── */}
      <section className="border-y border-line bg-white py-16">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6">
          {occasions.length > 0 && (
            <div>
              <SectionTitle eyebrow="Shop by occasion" title="What are you celebrating?" align="left" />
              <div className="mt-6 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:flex-wrap">
                {occasions.map((o) => (
                  <Link
                    key={o.slug}
                    href={`/shop?occasion=${o.slug}`}
                    className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-background px-5 py-3 font-medium transition-colors hover:border-teal hover:bg-teal/5"
                  >
                    <span className="text-xl" aria-hidden="true">
                      {o.emoji}
                    </span>
                    {o.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {recipients.length > 0 && (
            <div>
              <SectionTitle eyebrow="Shop for" title="Who is the gift for?" align="left" />
              <div className="mt-6 grid grid-cols-4 gap-x-3 gap-y-6 sm:grid-cols-5 lg:grid-cols-10">
                {recipients.map((r, i) => (
                  <Link key={r.slug} href={`/shop?for=${r.slug}`} className="group flex flex-col items-center gap-2 text-center text-sm font-medium">
                    <span
                      className={`grid aspect-square w-full max-w-20 place-items-center rounded-full text-3xl transition-transform group-hover:-translate-y-1 ${
                        ["bg-gold/25", "bg-teal/15", "bg-plum/15"][i % 3]
                      }`}
                      aria-hidden="true"
                    >
                      {r.emoji}
                    </span>
                    {r.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {budgets.length > 0 && (
            <div>
              <SectionTitle eyebrow="Gifts under" title="Thoughtful picks for every budget" align="left" />
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {budgets.map(({ b, n }, i) => (
                  <Link
                    key={b}
                    href={`/shop?under=${b}&sort=low`}
                    className={`confetti group rounded-3xl p-5 transition-transform hover:-translate-y-1 sm:p-6 ${
                      ["bg-gold/90 text-ink", "bg-teal text-white", "bg-plum text-white", "bg-ink text-white"][i % 4]
                    }`}
                  >
                    <span className="block text-xs font-bold uppercase tracking-[0.2em] opacity-80">Under</span>
                    <span className="mt-1 block font-display text-4xl font-semibold sm:text-5xl">{rupees(b)}</span>
                    <span className="mt-3 block text-sm opacity-80">
                      {n} {n === 1 ? "gift" : "gifts"} →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Bestsellers ── */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle eyebrow="Loved by our customers" title="Bestselling gifts" align="left" />
            <Link href="/shop" className="text-sm font-semibold text-teal hover:text-teal-deep">
              See all gifts →
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Offer ── */}
      {catalog.settings.offer.title && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="confetti relative grid overflow-hidden rounded-[2rem] bg-gold/90 md:grid-cols-[1.3fr_1fr]">
            <div className="p-8 sm:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-plum">Special offer</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{catalog.settings.offer.title}</h2>
              {catalog.settings.offer.text && <p className="mt-4 max-w-lg text-ink/75">{catalog.settings.offer.text}</p>}
              <Link
                href={offerProduct ? `/product/${offerProduct.slug}` : "/shop"}
                className="mt-7 inline-block rounded-full bg-ink px-7 py-3.5 font-semibold text-white hover:bg-teal-deep"
              >
                {offerProduct ? "Order now" : "Shop now"}
              </Link>
            </div>
            {offerProduct?.images[0] && (
              <div className="relative min-h-64">
                <Image src={offerProduct.images[0]} alt={offerProduct.name} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── How to order ── */}
      <section id="how-to-order" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionTitle eyebrow="Simple & safe" title="How to order" />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-3xl border border-line bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-teal font-display text-lg font-semibold text-white">{i + 1}</span>
              <h3 className="mt-5 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-sm text-muted">
          Prepaid orders only (UPI / bank transfer) · No cash on delivery · Courier charges confirmed in chat
        </p>
      </section>

      {/* ── AI surprise videos ── */}
      {ai && (
        <section className="bg-plum text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.2fr] md:py-20">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl">
              {ai.images[0] && <Image src={ai.images[0]} alt={ai.name} fill sizes="(min-width: 768px) 380px, 90vw" className="object-cover" />}
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-plum">▶ Video</span>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">By JOGI Edits</p>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">AI surprise videos that touch the heart</h2>
              <p className="mt-5 max-w-xl leading-relaxed text-white/75">
                Bring a loved one who is no longer with us into your wedding day, or surprise someone on their birthday or
                cradle ceremony. Send us photos and the story — we&apos;ve delivered 150+ of these.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/product/${ai.slug}`} className="rounded-full bg-gold px-7 py-3.5 font-semibold text-ink hover:bg-white">
                  Order a video
                </Link>
                <a href={site.edits} target="_blank" rel="noopener" className="rounded-full border border-white/30 px-6 py-3.5 font-semibold hover:border-white">
                  See examples on Instagram
                </a>
              </div>
            </div>
          </div>
        </section>
      )}


      {/* ── Reviews (only real ones, added in /admin) ── */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle eyebrow="Happy customers" title="What our customers say" align="left" />
            <p className="flex items-center gap-2 text-sm text-muted">
              <Stars rating={Math.round(avg)} className="text-lg" />
              <b className="text-ink">{avg.toFixed(1)}</b> from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </p>
          </div>
          <div className="mt-10">
            <ReviewCards reviews={reviews.slice(0, 6)} products={products} />
          </div>
          <div className="mt-8 text-center">
            <Link href="/review" className="inline-block rounded-full border-2 border-ink px-6 py-3 font-semibold hover:bg-ink hover:text-white">
              ★ Write a review
            </Link>
          </div>
        </section>
      )}
      {reviews.length === 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6 sm:p-8">
            <div>
              <p className="font-display text-2xl font-semibold">Got a gift from us?</p>
              <p className="mt-1 text-muted">Tell us how you liked it — your review helps other customers choose.</p>
            </div>
            <Link href="/review" className="rounded-full bg-ink px-6 py-3.5 font-semibold text-white hover:bg-teal-deep">
              ★ Write a review
            </Link>
          </div>
        </section>
      )}

      {/* ── Corporate & bulk ── */}
      <section className="mx-auto max-w-7xl px-4 pb-4 pt-16 sm:px-6">
        <div className="grid items-center gap-6 rounded-[2rem] border border-line bg-white p-8 sm:p-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Corporate &amp; bulk orders</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight">Return gifts, office gifts &amp; events</h2>
            <p className="mt-3 max-w-xl text-muted">
              Name pens, pen stands with your logo, keychains and frames in bulk — for weddings, birthdays, schools and companies.
              Special prices for larger orders.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent("Hi JOGI Creative Gifts! I'd like a quote for a bulk order:\nProduct:\nQuantity:\nNeeded by:")}`}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2 rounded-full bg-wa px-6 py-3.5 font-semibold text-white hover:opacity-90"
            >
              <WhatsAppIcon /> Get a bulk quote
            </a>
            <Link href="/shop?occasion=corporate" className="rounded-full border border-line px-6 py-3.5 font-semibold hover:bg-sand">
              Corporate gifts
            </Link>
          </div>
        </div>
      </section>

      {/* ── Visit us ── */}
      <section id="visit" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image src="/products/shop-owner.jpg" alt={`${site.owner} at the JOGI Creative Gifts shop`} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
            <div className="relative mt-10 aspect-[4/5] overflow-hidden rounded-3xl">
              <Image src="/products/shop-wall.jpg" alt="Frames on the wall of the shop" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          </div>
          <div>
            <SectionTitle eyebrow="Visit the shop" title="Come see the gifts in Tandur" align="left" />
            <p className="mt-5 leading-relaxed text-muted">
              Walk in to see frames, lamps and samples, choose your design with us, and pick up your order — or order from
              anywhere in India on WhatsApp.
            </p>
            <div className="mt-7 space-y-4 rounded-3xl border border-line bg-white p-6">
              <p className="flex gap-3">
                <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <span>
                  <b className="block">JOGI Creative Gifts</b>
                  {site.address.line}, {site.address.city}, {site.address.district} Dist., {site.address.state}
                </span>
              </p>
              <p className="flex gap-3">
                <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-wa" />
                <span>
                  {site.phoneDisplay} <span className="text-muted">(WhatsApp only)</span>
                </span>
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href={site.mapsUrl} target="_blank" rel="noopener" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-deep">
                  Get directions
                </a>
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-sand">
                  Message us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="border-t border-line bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionTitle eyebrow="Good to know" title="Questions & answers" />
          <div className="mt-10 divide-y divide-line rounded-3xl border border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <span className="text-xl text-teal transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-center gap-3 text-center">
            <GiftIcon className="h-8 w-8 text-plum" />
            <p className="font-display text-2xl font-semibold">Have an idea for a custom gift?</p>
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent("Hi JOGI Creative Gifts! I have an idea for a custom gift:")}`}
              target="_blank"
              rel="noopener"
              className="mt-2 flex items-center gap-2 rounded-full bg-wa px-7 py-3.5 font-semibold text-white hover:opacity-90"
            >
              <WhatsAppIcon /> Tell us on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
    </div>
  );
}
