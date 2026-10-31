// Customer-submitted reviews: checked, stored in the inbox, and published only when the admin approves.
import { randomBytes } from "node:crypto";
import type { Review } from "@/content/catalog";
import { getCatalogForAdmin, saveCatalog } from "./catalog";
import { inboxAdd, inboxList, inboxRead, inboxRemove } from "./storage";

export type PendingReview = Review & { createdAt: string; phone?: string };

export const LIMITS = { name: 40, place: 40, text: 600, phone: 15 };

/** Single-line-ish text: no control characters, collapsed spaces. */
const clean = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);

export function parseSubmission(form: FormData, products: { slug: string }[]): { review: PendingReview } | { error: string } {
  const name = clean(form.get("name"), LIMITS.name);
  const text = clean(form.get("text"), LIMITS.text);
  const rating = Number(form.get("rating"));
  if (!name) return { error: "Please add your name." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Please choose a star rating." };
  if (text.length < 10) return { error: "Please write a few words about your gift (at least 10 characters)." };
  if (/https?:\/\/|www\.|\.(com|in|net|org|xyz)\b/i.test(text + name)) return { error: "Please don't include links in your review." };
  const product = String(form.get("product") ?? "");
  const phone = clean(form.get("phone"), LIMITS.phone).replace(/[^\d+ ]/g, "");
  return {
    review: {
      id: `c-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`,
      name,
      place: clean(form.get("place"), LIMITS.place),
      rating,
      text,
      product: products.some((p) => p.slug === product) ? product : "",
      createdAt: new Date().toISOString(),
      ...(phone ? { phone } : {}),
    },
  };
}

export async function submitReview(review: PendingReview) {
  await inboxAdd(review.id, review);
}

function isPending(v: unknown): v is PendingReview {
  const r = v as PendingReview;
  return !!r && typeof r.id === "string" && typeof r.name === "string" && typeof r.text === "string" && typeof r.rating === "number";
}

export async function listPending(): Promise<PendingReview[]> {
  const all = (await inboxList()).filter(isPending);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Moves a waiting review onto the shop (newest first) and clears it from the inbox. Returns the published review. */
export async function approvePending(id: string): Promise<Review> {
  const pending = await inboxRead(id);
  if (!isPending(pending)) throw new Error("That review was already handled — reload the page.");
  const catalog = await getCatalogForAdmin();
  // Phone and date stay private; only what customers see is published.
  const review: Review = { id: pending.id, name: pending.name, place: pending.place ?? "", rating: pending.rating, text: pending.text, product: pending.product ?? "" };
  if (!catalog.reviews.some((r) => r.id === review.id)) await saveCatalog({ ...catalog, reviews: [review, ...catalog.reviews].slice(0, 100) });
  await inboxRemove(id);
  return review;
}

export async function deletePending(id: string) {
  await inboxRemove(id);
}
