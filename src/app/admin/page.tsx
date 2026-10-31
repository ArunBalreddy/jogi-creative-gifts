import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AdminApp from "@/components/admin/AdminApp";
import { currentUsername, isAdmin } from "@/lib/admin-auth";
import { defaultCatalog, getCatalogForAdmin, type Catalog } from "@/lib/catalog";
import { listPending, type PendingReview } from "@/lib/reviews";
import { storageMode } from "@/lib/storage";

export const metadata: Metadata = {
  title: "Shop admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-10 text-sm text-muted">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  let catalog: Catalog;
  let loadError: string | undefined;
  try {
    catalog = await getCatalogForAdmin();
  } catch (err) {
    // Never let a failed load be saved over the real shop — the app goes read-only.
    catalog = defaultCatalog();
    loadError = err instanceof Error ? err.message : "Couldn't load the saved shop.";
  }
  let pending: PendingReview[] = [];
  try {
    pending = await listPending();
  } catch {} // the Reviews tab has a "Check for new" button
  return (
    <AdminApp initial={catalog} pending={pending} storage={storageMode()} username={await currentUsername()} loadError={loadError} />
  );
}
