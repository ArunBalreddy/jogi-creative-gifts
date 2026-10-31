import type { Metadata } from "next";
import { Suspense } from "react";
import ReviewForm from "@/components/ReviewForm";
import { getCatalog, visible } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Write a review",
  description: "Got a gift from JOGI Creative Gifts? Tell us and others how you liked it.",
};

export default async function ReviewPage() {
  const products = visible(await getCatalog()).map((p) => ({ slug: p.slug, name: p.name }));
  return (
    <div className="confetti">
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-12 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Your review</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">How did you like your gift?</h1>
        <p className="mt-3 text-muted">
          Your words help other customers choose — and mean a lot to our small team in Tandur. Thank you! 🙏
        </p>
        {/* The form reads ?product= from the URL, which is only known in the browser. */}
        <Suspense fallback={<div className="mt-8 h-96 rounded-3xl bg-white" />}>
          <ReviewForm products={products} />
        </Suspense>
      </div>
    </div>
  );
}
