"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card-panel mx-auto max-w-md space-y-4 shadow-md">
      <h1 className="font-display text-2xl font-bold text-navy">Log in</h1>
      <p className="text-sm text-charcoal/75">
        Track recruitments and get update alerts on your dashboard.
      </p>
      {error ? (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
      ) : null}
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-navy">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-charcoal/20 px-3 py-2.5"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-navy">Password</span>
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-charcoal/20 px-3 py-2.5"
        />
      </label>
      <button type="submit" disabled={busy} className="btn-primary w-full">
        {busy ? "Signing in…" : "Log in"}
      </button>
      <p className="text-center text-sm text-charcoal/70">
        No account?{" "}
        <Link href="/register" className="font-semibold text-terracotta underline">
          Register
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
