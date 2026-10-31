"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </svg>
);

/** Search icon in the header → a search bar under it → /shop?q=… */
export default function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label="Search gifts" aria-expanded={open} className="rounded-full p-2.5 hover:bg-sand">
        {open ? <CloseIcon className="h-6 w-6" /> : <SearchIcon />}
      </button>
      {open && (
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
          }}
          className="absolute inset-x-0 top-full border-b border-line bg-background px-4 py-3 shadow-lg"
        >
          <div className="mx-auto flex max-w-3xl gap-2">
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
              placeholder="What are you looking for? Frame, lamp, rakhi, pen…"
              aria-label="Search gifts"
              className="min-w-0 flex-1 rounded-full border border-line bg-white px-5 py-3 focus:border-teal focus:outline-none"
            />
            <button className="rounded-full bg-ink px-6 font-semibold text-white hover:bg-teal-deep">Search</button>
          </div>
        </form>
      )}
    </>
  );
}
