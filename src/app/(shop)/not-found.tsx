import Link from "next/link";
import { GiftIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <GiftIcon className="h-12 w-12 text-plum" />
      <h1 className="mt-5 font-display text-4xl font-semibold">This gift isn&apos;t here</h1>
      <p className="mt-3 text-muted">It may have been moved or sold out. Have a look at everything we make.</p>
      <Link href="/shop" className="mt-8 rounded-full bg-ink px-7 py-3.5 font-semibold text-white hover:bg-teal-deep">
        Shop all gifts
      </Link>
    </div>
  );
}
