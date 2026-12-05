"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { Lock } from "lucide-react";
import { api } from "@/lib/client-api";
import { PasswordInput } from "@/components/store/auth-forms";
import { safeRedirectPath } from "@/lib/utils";
import { adminBtn, adminInput } from "@/components/admin/ui";

export function AdminLoginForm() {
  const params = useSearchParams();
  const next = safeRedirectPath(params.get("next"), "/admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="w-full max-w-sm">
      <div className="mb-7 flex flex-col items-center">
        <Image src="/brand/zullora-logo-v2.webp" alt="ZULLORA" width={1260} height={590} className="h-auto w-[190px] rounded-md" priority />
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">Admin</p>
      </div>
      <form
        className="space-y-5 rounded-xl border border-line bg-white p-7 shadow-[0_8px_30px_-12px_rgba(5,10,36,0.18)]"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            const r = await api<{ mustChangePassword: boolean }>("/api/admin/auth/login", { body: { email, password } });
            window.location.assign(r.mustChangePassword ? "/admin/change-password" : next.startsWith("/admin") ? next : "/admin");
          } catch (err) {
            setBusy(false);
            setError(err instanceof Error ? err.message : "Sign in failed");
          }
        }}
      >
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <Lock className="h-5 w-5 text-primary" aria-hidden /> Staff sign in
        </h1>
        {error && (
          <p role="alert" className="rounded border border-danger/30 bg-danger/5 px-3 py-2 text-[13px] text-danger">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="a-email" className="mb-1.5 block text-[13px] font-medium">Email</label>
          <input id="a-email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={adminInput} />
        </div>
        <PasswordInput id="a-pw" value={password} onChange={setPassword} autoComplete="current-password" />
        <button type="submit" disabled={busy} className={`${adminBtn} w-full`}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-[13px]">
          <Link href="/admin/forgot-password" className="font-medium text-primary hover:underline">Forgot password?</Link>
        </p>
      </form>
      <p className="mt-6 text-center text-[12px] text-muted">Access is restricted to authorised ZULLORA staff. All actions are logged.</p>
    </div>
  );
}
