"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { uploadPhoto } from "./upload";

export const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-teal focus:outline-none disabled:bg-sand/50";
export const btn = "rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50";
export const btnPrimary = `${btn} bg-ink text-white hover:bg-teal-deep`;
export const btnGhost = `${btn} border border-line bg-white hover:bg-sand`;
export const iconBtn = "grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-sm hover:bg-sand disabled:opacity-30";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {hint && <span className="ml-2 text-xs text-muted">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-3 text-left">
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-teal" : "bg-ink/20"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </button>
  );
}

export const move = <T,>(list: T[], from: number, to: number) => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

/** Photo strip with reorder/remove and an "Add photos" button that uploads straight away. */
export function PhotoPicker({
  images,
  onChange,
  max = 8,
  disabled,
}: {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  // Keep the latest list for uploads that finish one after another.
  const latest = useRef(images);
  useEffect(() => {
    latest.current = images;
  }, [images]);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const room = max - latest.current.length;
    const list = [...files].slice(0, Math.max(0, room));
    if (!list.length) return setError(`Up to ${max} photos.`);
    for (const [i, file] of list.entries()) {
      try {
        setBusy(`Uploading ${i + 1} of ${list.length}…`);
        const url = await uploadPhoto(file, (p) => setBusy(`Uploading ${i + 1} of ${list.length}… ${Math.round(p * 100)}%`));
        onChange([...latest.current, url]);
        latest.current = [...latest.current, url];
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed.");
        break;
      }
    }
    setBusy(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={src + i} className="w-24">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-sand">
              <Image src={src} alt="" fill sizes="96px" className="object-cover" />
              {i === 0 && <span className="absolute left-1 top-1 rounded bg-ink/80 px-1.5 py-0.5 text-[10px] font-bold text-white">Main</span>}
            </div>
            <div className="mt-1 flex justify-between">
              <button type="button" aria-label="Move left" disabled={disabled || i === 0} onClick={() => onChange(move(images, i, i - 1))} className="px-1.5 text-muted hover:text-ink disabled:opacity-20">
                ←
              </button>
              <button type="button" disabled={disabled} onClick={() => onChange(images.filter((_, j) => j !== i))} className="px-1.5 text-xs text-red-700 hover:underline">
                Remove
              </button>
              <button type="button" aria-label="Move right" disabled={disabled || i === images.length - 1} onClick={() => onChange(move(images, i, i + 1))} className="px-1.5 text-muted hover:text-ink disabled:opacity-20">
                →
              </button>
            </div>
          </div>
        ))}
        {images.length < max && (
          <button
            type="button"
            disabled={disabled || !!busy}
            onClick={() => fileRef.current?.click()}
            className="grid aspect-[4/5] w-24 place-items-center rounded-xl border-2 border-dashed border-line text-center text-xs font-semibold text-muted hover:border-teal hover:text-teal disabled:opacity-50"
          >
            {busy ? "…" : "+ Add photos"}
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      {busy && <p className="mt-2 text-xs text-teal">{busy}</p>}
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
