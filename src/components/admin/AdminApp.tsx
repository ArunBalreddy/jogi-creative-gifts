"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { logoutAction, saveCatalogAction } from "@/app/admin/actions";
import type { Catalog } from "@/lib/catalog";
import type { PendingReview } from "@/lib/reviews";
import type { StorageMode } from "@/lib/storage";
import CategoriesAdmin from "./CategoriesAdmin";
import HeroAdmin from "./HeroAdmin";
import ProductsAdmin from "./ProductsAdmin";
import ReviewsAdmin from "./ReviewsAdmin";
import { AccountAdmin, SettingsAdmin } from "./SettingsAdmin";
import { btnGhost, btnPrimary } from "./ui";

type Tab = "home" | "products" | "categories" | "reviews" | "settings" | "account";

/** The whole shop is edited as one draft and saved with one button, so a half-finished edit never goes live. */
export default function AdminApp({
  initial,
  pending: initialPending,
  storage,
  username,
  loadError,
}: {
  initial: Catalog;
  pending: PendingReview[];
  storage: StorageMode;
  username: string;
  loadError?: string;
}) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [pending, setPending] = useState(initialPending);
  const [tab, setTab] = useState<Tab>("products");
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const readOnly = storage === "none" || !!loadError;
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  // Don't lose unsaved edits to an accidental back/close.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function save() {
    setStatus(null);
    startSaving(async () => {
      const res = await saveCatalogAction(draft);
      if (res.ok) {
        setSaved(res.catalog);
        setDraft(res.catalog);
        setStatus({ kind: "ok", text: "Saved — the shop is updated." });
      } else setStatus({ kind: "error", text: res.error });
    });
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "products", label: `Products (${draft.products.length})` },
    { id: "categories", label: "Categories" },
    { id: "home", label: "Home page" },
    { id: "reviews", label: pending.length ? `Reviews · ${pending.length} new` : `Reviews (${draft.reviews.length})` },
    { id: "settings", label: "Shop settings" },
    { id: "account", label: "Account" },
  ];

  return (
    <div className="min-h-svh pb-32">
      <header className="sticky top-0 z-30 border-b border-line bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Image src="/brand/logo.png" alt="JOGI Creative Gifts" width={900} height={464} className="h-9 w-auto" />
            <span className="hidden text-xs font-bold uppercase tracking-[0.2em] text-teal sm:inline">Shop admin</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener" className={btnGhost}>
              View shop ↗
            </a>
            <form action={logoutAction}>
              <button className="px-2 text-sm text-muted hover:text-ink">Sign out</button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                tab === t.id ? "border-teal text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {loadError && (
          <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
            Couldn&apos;t load the saved shop ({loadError}). Editing is paused so nothing gets overwritten — reload the page to try again.
          </p>
        )}
        {storage === "none" && (
          <p className="mb-5 rounded-xl bg-gold/20 p-4 text-sm">
            Saving isn&apos;t connected yet. Add <code>CLOUDINARY_URL</code> in Vercel → Settings → Environment Variables and redeploy.
          </p>
        )}
        {storage === "dev" && (
          <p className="mb-5 rounded-xl bg-sand p-3 text-xs text-muted">Development mode: changes are saved to this computer (.data/), not Cloudinary.</p>
        )}

        {tab === "products" && (
          <ProductsAdmin
            products={draft.products}
            categories={draft.categories}
            readOnly={readOnly}
            onChange={(products) => setDraft((d) => ({ ...d, products }))}
          />
        )}
        {tab === "home" && (
          <HeroAdmin
            hero={draft.settings.hero}
            products={draft.products}
            readOnly={readOnly}
            onChange={(hero) => setDraft((d) => ({ ...d, settings: { ...d.settings, hero } }))}
          />
        )}
        {tab === "categories" && (
          <CategoriesAdmin
            categories={draft.categories}
            products={draft.products}
            readOnly={readOnly}
            onChange={(categories) => setDraft((d) => ({ ...d, categories }))}
          />
        )}
        {tab === "reviews" && (
          <ReviewsAdmin
            reviews={draft.reviews}
            products={draft.products}
            readOnly={readOnly}
            onChange={(reviews) => setDraft((d) => ({ ...d, reviews }))}
            pending={pending}
            onPending={setPending}
            autoPublish={draft.settings.reviewsAutoPublish}
            savedAutoPublish={saved.settings.reviewsAutoPublish}
            onAutoPublish={(reviewsAutoPublish) => setDraft((d) => ({ ...d, settings: { ...d.settings, reviewsAutoPublish } }))}
            onApproved={(review) => {
              // Already saved on the server — add it to both copies so it doesn't count as an unsaved change.
              const add = (c: Catalog) => (c.reviews.some((r) => r.id === review.id) ? c : { ...c, reviews: [review, ...c.reviews] });
              setSaved(add);
              setDraft(add);
            }}
          />
        )}
        {tab === "settings" && (
          <SettingsAdmin settings={draft.settings} products={draft.products} readOnly={readOnly} onChange={(settings) => setDraft((d) => ({ ...d, settings }))} />
        )}
        {tab === "account" && <AccountAdmin username={username} readOnly={readOnly} />}
      </main>

      {(dirty || status) && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <p role="status" className={`text-sm ${status?.kind === "error" ? "text-red-700" : status?.kind === "ok" && !dirty ? "text-teal-deep" : "text-muted"}`}>
              {dirty ? (status?.kind === "error" ? status.text : "You have unsaved changes.") : status?.text}
            </p>
            {dirty ? (
              <div className="flex gap-2">
                <button
                  onClick={() => confirm("Throw away all changes since the last save?") && (setDraft(saved), setStatus(null))}
                  disabled={saving}
                  className={btnGhost}
                >
                  Discard
                </button>
                <button onClick={save} disabled={saving || readOnly} className={btnPrimary}>
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            ) : (
              <button onClick={() => setStatus(null)} className="text-sm text-muted hover:text-ink">
                Close
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
