import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-charcoal/80">
        The page may have moved, or the job is still in review. Try search or go
        back home.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-primary">
          Home
        </Link>
        <Link href="/search" className="btn-accent">
          Search
        </Link>
      </div>
    </div>
  );
}
