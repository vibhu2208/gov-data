"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <form
        onSubmit={onSubmit}
        className="card-panel mx-auto max-w-md space-y-4 shadow-md"
      >
        <h1 className="font-display text-2xl font-bold text-navy">
          Create account
        </h1>
        <p className="text-sm text-charcoal/75">
          Follow recruitments and receive in-app updates when admit cards,
          results and notices are published.
        </p>
        {error ? (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-navy">Name (optional)</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-charcoal/20 px-3 py-2.5"
          />
        </label>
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
          <span className="mt-1 block text-xs text-charcoal/60">
            At least 8 characters
          </span>
        </label>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Creating…" : "Register"}
        </button>
        <p className="text-center text-sm text-charcoal/70">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-terracotta underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
