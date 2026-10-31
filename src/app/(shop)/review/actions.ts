"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { CATALOG_TAG, getCatalog, visible } from "@/lib/catalog";
import { parseSubmission, submitReview } from "@/lib/reviews";

export type ReviewFormState = { ok?: boolean; live?: boolean; error?: string };

// Light spam guard: at most 3 reviews per hour from one IP (per server instance), plus a hidden honeypot field.
const recent = new Map<string, number[]>();
const HOUR = 60 * 60 * 1000;

export async function submitReviewAction(_: ReviewFormState, form: FormData): Promise<ReviewFormState> {
  if (String(form.get("company") ?? "")) return { ok: true }; // a bot filled the hidden field — pretend it worked
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (times.length >= 3) return { error: "Thanks! You've already sent a few reviews — please try again later." };

  const catalog = await getCatalog();
  const parsed = parseSubmission(form, visible(catalog));
  if ("error" in parsed) return { error: parsed.error };
  try {
    await submitReview(parsed.review);
  } catch {
    return { error: "Sorry, we couldn't save your review right now. Please try again, or send it to us on WhatsApp." };
  }
  recent.set(ip, [...times, now]);
  const live = catalog.settings.reviewsAutoPublish;
  if (live) updateTag(CATALOG_TAG); // show it on the shop right away
  return { ok: true, live };
}
