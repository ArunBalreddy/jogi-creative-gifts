"use client";

import { useActionState } from "react";
import { changePasswordAction, type FormState } from "@/app/admin/actions";
import type { Product } from "@/content/catalog";
import type { ShopSettings } from "@/content/site";
import { Field, Toggle, btnPrimary, input } from "./ui";

export function SettingsAdmin({
  settings,
  products,
  onChange,
  readOnly,
}: {
  settings: ShopSettings;
  products: Product[];
  onChange: (s: ShopSettings) => void;
  readOnly: boolean;
}) {
  const offer = settings.offer;
  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Orders</h3>
        <Field label="WhatsApp number for orders" hint="with country code, digits only">
          <input
            value={settings.whatsapp}
            onChange={(e) => onChange({ ...settings, whatsapp: e.target.value.replace(/\D/g, "") })}
            inputMode="numeric"
            className={input}
            disabled={readOnly}
          />
        </Field>
        <p className="text-xs text-muted">Every order and chat button on the site sends messages to this number.</p>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Gift wrap</h3>
        <Toggle
          checked={settings.giftWrap.enabled}
          onChange={(enabled) => onChange({ ...settings, giftWrap: { ...settings.giftWrap, enabled } })}
          label="Offer gift wrap on products"
          hint="Customers can tick “Add gift wrap”"
        />
        {settings.giftWrap.enabled && (
          <Field label="Gift wrap price (₹ per item)" hint="empty = confirmed on WhatsApp">
            <input
              value={settings.giftWrap.price ?? ""}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                onChange({ ...settings, giftWrap: { ...settings.giftWrap, price: v ? Number(v) : null } });
              }}
              inputMode="numeric"
              className={input}
              disabled={readOnly}
            />
          </Field>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Top announcement</h3>
        <Field label="Text in the strip above the header" hint="empty = hidden">
          <input value={settings.announcement} maxLength={160} onChange={(e) => onChange({ ...settings, announcement: e.target.value })} className={input} disabled={readOnly} />
        </Field>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Offer banner on the home page</h3>
        <Field label="Title" hint="empty = no banner">
          <input value={offer.title} maxLength={80} onChange={(e) => onChange({ ...settings, offer: { ...offer, title: e.target.value } })} className={input} disabled={readOnly} />
        </Field>
        <Field label="Text">
          <textarea value={offer.text} maxLength={240} rows={2} onChange={(e) => onChange({ ...settings, offer: { ...offer, text: e.target.value } })} className={`${input} resize-y`} disabled={readOnly} />
        </Field>
        <Field label="Product the banner links to">
          <select value={offer.productSlug} onChange={(e) => onChange({ ...settings, offer: { ...offer, productSlug: e.target.value } })} className={input} disabled={readOnly}>
            <option value="">— Whole shop —</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name || p.slug}
              </option>
            ))}
          </select>
        </Field>
      </section>
    </div>
  );
}

export function AccountAdmin({ username, readOnly }: { username: string; readOnly: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(changePasswordAction, {});
  return (
    <form action={action} className="max-w-md space-y-4 rounded-2xl border border-line bg-white p-5">
      <h3 className="font-display text-lg font-semibold">Change username &amp; password</h3>
      <Field label="Current password">
        <input name="current" type="password" required autoComplete="current-password" className={input} />
      </Field>
      <Field label="Username">
        <input name="username" defaultValue={username} required autoComplete="username" autoCapitalize="none" className={input} />
      </Field>
      <Field label="New password" hint="at least 10 characters">
        <input name="next" type="password" required minLength={10} autoComplete="new-password" className={input} />
      </Field>
      <Field label="New password again">
        <input name="confirm" type="password" required minLength={10} autoComplete="new-password" className={input} />
      </Field>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-teal-deep">{state.ok}</p>}
      <button type="submit" disabled={pending || readOnly} className={btnPrimary}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
