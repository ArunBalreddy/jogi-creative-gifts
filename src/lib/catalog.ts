// The shop's products, categories and settings, editable from /admin. Until the admin first saves,
// they come from src/content/catalog.ts and src/content/site.ts.
import { cacheLife, cacheTag } from "next/cache";
import {
  OCCASIONS,
  RECIPIENTS,
  builtInCategories,
  builtInProducts,
  type Category,
  type Product,
  type ProductOption,
  type Review,
} from "@/content/catalog";
import { defaultHero, defaultSettings, type HeroContent, type ShopSettings } from "@/content/site";
import { cloudinaryConfig } from "./cloudinary";
import { inboxList, readDoc, writeDoc } from "./storage";

export const CATALOG_TAG = "catalog";

export type Catalog = {
  version: 1;
  updatedAt: string;
  categories: Category[];
  products: Product[];
  settings: ShopSettings;
  reviews: Review[];
};

export function defaultCatalog(): Catalog {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    categories: builtInCategories,
    products: builtInProducts,
    settings: defaultSettings,
    reviews: [],
  };
}

/** Public site: cached, refreshed the moment the admin saves (updateTag). */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("max");
  let catalog: Catalog;
  try {
    const saved = await readDoc("catalog", false);
    catalog = saved ? validateCatalog(saved) : defaultCatalog();
  } catch (err) {
    console.error("Couldn't load the saved catalog; showing the built-in one.", err);
    return defaultCatalog();
  }
  if (!catalog.settings.reviewsAutoPublish) return catalog;
  // Instant publishing: reviews still in the inbox are shown too (newest first), until the admin marks them seen or deletes them.
  try {
    const known = new Set(catalog.reviews.map((r) => r.id));
    const fresh = (await inboxList())
      .map((raw) => raw as Review & { createdAt?: string })
      .filter((r) => r && typeof r.id === "string" && typeof r.name === "string" && typeof r.text === "string" && !known.has(r.id))
      .sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))
      .map((r) => ({
        id: r.id,
        name: String(r.name).slice(0, 40),
        place: String(r.place ?? "").slice(0, 40),
        rating: Math.min(5, Math.max(1, Math.round(Number(r.rating)) || 5)),
        text: String(r.text).slice(0, 600),
        product: catalog.products.some((p) => p.slug === r.product) ? r.product : "",
      }));
    return { ...catalog, reviews: [...fresh, ...catalog.reviews] };
  } catch (err) {
    console.error("Couldn't load new reviews.", err);
    return catalog;
  }
}

/** Admin: always the latest saved copy. Throws if storage can't be read, so a failed load is never saved over. */
export async function getCatalogForAdmin(): Promise<Catalog> {
  const saved = await readDoc("catalog", true);
  return saved ? validateCatalog(saved) : defaultCatalog();
}

export async function saveCatalog(input: unknown): Promise<Catalog> {
  const catalog = { ...validateCatalog(input), updatedAt: new Date().toISOString() };
  await writeDoc("catalog", catalog);
  return catalog;
}

/** Public products only, in admin order. */
export const visible = (c: Catalog) => c.products.filter((p) => !p.hidden && c.categories.some((k) => k.slug === p.category));

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "item";

// ── validation: everything the admin saves is checked before it's stored ──

const LOCAL_IMAGE = /^\/(products|uploads)\/[\w./-]+$/;
function isImageUrl(u: unknown): u is string {
  if (typeof u !== "string" || u.length > 600) return false;
  if (LOCAL_IMAGE.test(u) && !u.includes("..")) return true;
  const cloud = cloudinaryConfig()?.cloud;
  return !!cloud && u.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`);
}
const text = (v: unknown, max: number, label: string, required = true): string => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new Error(`${label} can't be empty.`);
  if (s.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
  return s;
};
const price = (v: unknown, label: string): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) throw new Error(`${label}: enter a price in rupees, or leave it empty.`);
  return Math.round(n);
};
const SLUG = /^[a-z0-9][a-z0-9-]{0,59}$/;

export function validateCatalog(input: unknown): Catalog {
  const c = input as Partial<Catalog>;
  if (!c || !Array.isArray(c.categories) || !Array.isArray(c.products)) throw new Error("Invalid shop data.");
  if (c.categories.length < 1 || c.categories.length > 30) throw new Error("The shop needs 1–30 categories.");
  if (c.products.length > 500) throw new Error("Too many products (max 500).");

  const categories: Category[] = c.categories.map((raw) => {
    const k = raw as Category;
    const name = text(k?.name, 40, "Category name");
    if (typeof k.slug !== "string" || !SLUG.test(k.slug)) throw new Error(`Category "${name}" has an invalid link name.`);
    return {
      slug: k.slug,
      name,
      blurb: text(k.blurb, 80, `"${name}" description`, false),
      image: isImageUrl(k.image) ? k.image : "",
    };
  });
  if (new Set(categories.map((k) => k.slug)).size !== categories.length) throw new Error("Two categories share a link name.");

  const slugs = new Set<string>();
  const products: Product[] = c.products.map((raw) => {
    const p = raw as Product;
    const name = text(p?.name, 80, "Product name");
    if (typeof p.slug !== "string" || !SLUG.test(p.slug)) throw new Error(`"${name}" has an invalid link name.`);
    if (slugs.has(p.slug)) throw new Error(`Two products share the link name "${p.slug}".`);
    slugs.add(p.slug);
    if (!categories.some((k) => k.slug === p.category)) throw new Error(`"${name}" is in a category that doesn't exist.`);
    if (!Array.isArray(p.images) || p.images.length > 8 || !p.images.every(isImageUrl))
      throw new Error(`"${name}" has an invalid photo (max 8 photos).`);
    const highlights = (Array.isArray(p.highlights) ? p.highlights : [])
      .map((h) => text(h, 80, `"${name}" highlight`, false))
      .filter(Boolean)
      .slice(0, 8);
    const options: ProductOption[] = (Array.isArray(p.options) ? p.options : []).slice(0, 3).map((o) => ({
      name: text(o?.name, 30, `"${name}" option name`),
      values: (Array.isArray(o.values) ? o.values : []).slice(0, 20).map((v) => ({
        label: text(v?.label, 40, `"${name}" option`),
        price: price(v?.price, `"${name}" ${o.name}`),
      })),
    }));
    if (options.some((o) => o.values.length === 0)) throw new Error(`"${name}": every option needs at least one choice.`);
    const photos = Number(p.photos);
    const mrp = price(p.mrp, `"${name}" MRP`);
    const pick = (list: unknown, allowed: { slug: string }[]) =>
      Array.isArray(list) ? allowed.filter((t) => list.includes(t.slug)).map((t) => t.slug) : [];
    return {
      slug: p.slug,
      name,
      category: p.category,
      price: price(p.price, `"${name}" price`),
      priceNote: text(p.priceNote, 20, `"${name}" price note`, false) || undefined,
      description: text(p.description, 1200, `"${name}" description`, false),
      highlights,
      options,
      personalise: {
        name: text(p.personalise?.name, 80, `"${name}" name field`, false) || undefined,
        message: text(p.personalise?.message, 80, `"${name}" message field`, false) || undefined,
      },
      photos: Number.isInteger(photos) && photos >= 0 && photos <= 50 ? photos : 0,
      images: p.images,
      badge: text(p.badge, 24, `"${name}" badge`, false) || undefined,
      featured: Boolean(p.featured) || undefined,
      hidden: Boolean(p.hidden) || undefined,
      mrp: mrp || undefined,
      occasions: pick(p.occasions, OCCASIONS),
      recipients: pick(p.recipients, RECIPIENTS),
    };
  });

  const s = (c.settings ?? defaultSettings) as ShopSettings;
  const whatsapp = String(s.whatsapp ?? "").replace(/\D/g, "");
  if (whatsapp.length < 11 || whatsapp.length > 15) throw new Error("WhatsApp number: include the country code, e.g. 919642568410.");
  const settings: ShopSettings = {
    announcement: text(s.announcement, 160, "Announcement", false),
    offer: {
      title: text(s.offer?.title, 80, "Offer title", false),
      text: text(s.offer?.text, 240, "Offer text", false),
      productSlug: slugs.has(s.offer?.productSlug) ? s.offer.productSlug : "",
    },
    whatsapp,
    giftWrap: {
      enabled: s.giftWrap ? Boolean(s.giftWrap.enabled) : defaultSettings.giftWrap.enabled,
      price: price(s.giftWrap?.price, "Gift wrap price"),
    },
    reviewsAutoPublish: Boolean(s.reviewsAutoPublish),
    hero: validateHero(s.hero, slugs),
  };

  const reviewIds = new Set<string>();
  const reviews: Review[] = (Array.isArray(c.reviews) ? c.reviews : []).slice(0, 100).map((raw) => {
    const r = raw as Review;
    const id = typeof r?.id === "string" && /^[a-z0-9-]{1,40}$/.test(r.id) && !reviewIds.has(r.id) ? r.id : null;
    if (!id) throw new Error("A review has an invalid id.");
    reviewIds.add(id);
    const rating = Math.round(Number(r.rating));
    return {
      id,
      name: text(r.name, 40, "Reviewer name"),
      place: text(r.place, 40, "Review place", false),
      rating: rating >= 1 && rating <= 5 ? rating : 5,
      text: text(r.text, 600, "Review text"),
      product: slugs.has(r.product) ? r.product : "",
    };
  });

  return {
    version: 1,
    updatedAt: typeof c.updatedAt === "string" ? c.updatedAt : new Date(0).toISOString(),
    categories,
    products,
    settings,
    reviews,
  };
}

function validateHero(input: unknown, slugs: Set<string>): HeroContent {
  if (!input || typeof input !== "object") return defaultHero;
  const h = input as Partial<HeroContent>;
  const stats = (Array.isArray(h.stats) ? h.stats : [])
    .slice(0, 3)
    .map((st) => ({ value: text(st?.value, 14, "Home page number", false), label: text(st?.label, 30, "Home page number label", false) }))
    .filter((st) => st.value || st.label);
  const cards = (Array.isArray(h.cards) ? h.cards : []).slice(0, 3).map((c) => ({
    product: slugs.has(c?.product) ? c.product : "",
    image: isImageUrl(c?.image) ? c.image : "",
    caption: text(c?.caption, 40, "Home page photo caption", false),
  }));
  return {
    eyebrow: text(h.eyebrow, 60, "Home page small label", false),
    title: text(h.title, 50, "Home page headline"),
    titleAccent: text(h.titleAccent, 40, "Home page headline (teal part)", false),
    text: text(h.text, 260, "Home page description", false),
    telugu: text(h.telugu, 120, "Home page Telugu line", false),
    badge: text(h.badge, 20, "Home page sticker", false),
    stats,
    cards,
  };
}
