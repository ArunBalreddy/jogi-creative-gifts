"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { changeCredentials, requireAdmin, signIn, signOut } from "@/lib/admin-auth";
import { CATALOG_TAG, saveCatalog, type Catalog } from "@/lib/catalog";
import { cloudinaryConfig, signUploadParams } from "@/lib/cloudinary";
import { approvePending, deletePending, listPending, type PendingReview } from "@/lib/reviews";
import { storageMode } from "@/lib/storage";
import type { Review } from "@/content/catalog";

export type FormState = { error?: string; ok?: string };

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const error = await signIn(String(form.get("username") ?? ""), String(form.get("password") ?? ""));
  if (error) return { error };
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  if (storageMode() === "none") return { error: "Connect Cloudinary first — the new password needs somewhere to be stored." };
  const next = String(form.get("next") ?? "");
  if (next !== String(form.get("confirm") ?? "")) return { error: "The new passwords don't match." };
  try {
    const error = await changeCredentials(String(form.get("current") ?? ""), String(form.get("username") ?? ""), next);
    return error ? { error } : { ok: "Password changed. Other devices have been signed out." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Couldn't change the password." };
  }
}

/** Saves the whole shop (products, categories, settings) and refreshes the public site. */
export async function saveCatalogAction(catalog: Catalog): Promise<{ ok: true; catalog: Catalog } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    const saved = await saveCatalog(catalog);
    updateTag(CATALOG_TAG);
    return { ok: true, catalog: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Couldn't save." };
  }
}

export type UploadTicket =
  | { mode: "cloudinary"; cloud: string; apiKey: string; folder: string; timestamp: number; signature: string }
  | { mode: "dev" }
  | { mode: "none"; error: string };

/** Permission for the browser to upload one product photo. */
export async function uploadTicketAction(): Promise<UploadTicket> {
  await requireAdmin();
  const cfg = cloudinaryConfig();
  if (cfg) return { mode: "cloudinary", ...signUploadParams(cfg, "jogi-gifts/products") };
  if (storageMode() === "dev") return { mode: "dev" };
  return { mode: "none", error: "Uploads need Cloudinary — add CLOUDINARY_URL in Vercel." };
}

// ── reviews sent by customers ──

const PENDING_ID = /^c-[a-z0-9-]{1,40}$/;

export async function listPendingAction(): Promise<{ ok: true; pending: PendingReview[] } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    return { ok: true, pending: await listPending() };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Couldn't check for new reviews." };
  }
}

/** Publishes a customer's review on the shop. */
export async function approveReviewAction(id: string): Promise<{ ok: true; review: Review } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!PENDING_ID.test(id)) throw new Error("Unknown review.");
    const review = await approvePending(id);
    updateTag(CATALOG_TAG);
    return { ok: true, review };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Couldn't publish the review." };
  }
}

export async function deletePendingAction(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    if (!PENDING_ID.test(id)) throw new Error("Unknown review.");
    await deletePending(id);
    updateTag(CATALOG_TAG); // with instant publishing it was live — take it off the shop
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Couldn't delete the review." };
  }
}
