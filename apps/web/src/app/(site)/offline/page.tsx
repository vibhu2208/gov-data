export const metadata = {
  title: "Offline",
  robots: { index: false },
};

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
        Offline
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy">
        You are offline
      </h1>
      <p className="mt-3 text-sm text-charcoal/80">
        Cached pages may still work. Reconnect to load the latest verified jobs,
        admit cards and results.
      </p>
    </div>
  );
}
