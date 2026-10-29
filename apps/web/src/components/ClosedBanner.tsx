import { copy, type Lang } from "@/lib/i18n";

export function ClosedBanner({ lang = "en" }: { lang?: Lang }) {
  const t = copy[lang];
  return (
    <div className="mb-4 rounded-md border border-terracotta/30 bg-ivory px-4 py-3 text-sm text-charcoal">
      <strong className="text-terracotta">{t.closed}.</strong> This notice is no
      longer accepting applications. Check related open jobs below when available.
    </div>
  );
}
