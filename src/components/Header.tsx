import Image from "next/image";
import Link from "next/link";
import CartButton from "./cart/CartButton";
import HeaderSearch from "./HeaderSearch";
import MobileNav from "./MobileNav";

export const nav = [
  { href: "/shop", label: "Shop all" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how-to-order", label: "How to order" },
  { href: "/#visit", label: "Visit us" },
];

export default function Header({ announcement }: { announcement: string }) {
  return (
    <>
      {announcement && (
        <div className="bg-teal-deep px-4 py-2 text-center text-xs font-medium text-white sm:text-[13px]">{announcement}</div>
      )}
      <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6">
          <Link href="/" className="shrink-0" aria-label="JOGI Creative Gifts — home">
            <Image src="/brand/logo.png" alt="JOGI Creative Gifts" width={900} height={464} priority className="h-12 w-auto sm:h-14" />
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="text-ink/80 transition-colors hover:text-teal">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <HeaderSearch />
            <CartButton />
            <MobileNav />
          </div>
        </div>
      </header>
    </>
  );
}
