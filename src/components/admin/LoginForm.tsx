"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, type FormState } from "@/app/admin/actions";

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-ink focus:border-teal focus:outline-none";

export default function LoginForm({ setup }: { setup: "ready" | "unconfigured" | "error" }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  const [username, setUsername] = useState(""); // controlled, so it survives the form reset after a failed attempt

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center text-center">
        <Image src="/brand/logo-full.png" alt="JOGI Creative Gifts" width={1000} height={665} priority className="h-32 w-auto" />
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-teal">Shop admin</p>
      </div>

      {setup === "unconfigured" ? (
        <p className="rounded-2xl border border-line bg-white p-6 text-sm leading-relaxed text-muted">
          Admin sign-in isn&apos;t set up yet. Add <code className="text-ink">ADMIN_USERNAME</code> and{" "}
          <code className="text-ink">ADMIN_PASSWORD</code> in Vercel → Settings → Environment Variables, then redeploy.
        </p>
      ) : (
        <form action={action} className="space-y-5 rounded-3xl border border-line bg-white p-7 shadow-sm">
          <label className="block text-sm font-medium">
            Username
            <input
              name="username"
              required
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={field}
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input name="password" type="password" required autoComplete="current-password" className={field} />
          </label>
          {(state.error || setup === "error") && (
            <p role="alert" className="text-sm text-red-700">
              {state.error ?? "Can't reach storage right now. Please try again in a moment."}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-ink py-3.5 font-semibold text-white transition-colors hover:bg-teal-deep disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-sm text-muted">
        <Link href="/" className="hover:text-teal">
          ← Back to the shop
        </Link>
      </p>
    </div>
  );
}
