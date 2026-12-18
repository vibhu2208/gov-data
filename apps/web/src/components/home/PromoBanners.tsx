import Link from "next/link";
import { copy, langHref, type Lang } from "@/lib/i18n";

function whatsappChannelHref(lang: Lang): string {
  const channel = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim();
  if (channel) return channel;
  return langHref("/contact", lang);
}

export function PromoBanners({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const channelHref = whatsappChannelHref(lang);
  const channelExternal = channelHref.startsWith("http");

  return (
    <div className="mt-5 grid gap-2.5 sm:mt-6 md:grid-cols-2 md:gap-3">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white px-4 py-4 shadow-[0_12px_32px_rgba(8,18,42,0.22)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-navy sm:text-base">
            {t.whatsappJobsTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-charcoal/70 sm:text-sm">
            {t.whatsappJobsSub}
          </p>
        </div>
        <Link
          href={channelHref}
          {...(channelExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-terracotta px-3.5 text-sm font-semibold text-white transition hover:bg-[#8f4633] focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
        >
          {t.joinChannel}
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-navy/85 px-4 py-4 shadow-[0_12px_32px_rgba(8,18,42,0.22)] backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-white sm:text-base">
            {t.hiringTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white/75 sm:text-sm">
            {t.hiringSub}
          </p>
        </div>
        <Link
          href={langHref("/contact", lang)}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-white px-3.5 text-sm font-semibold text-navy transition hover:bg-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        >
          {t.postJob}
        </Link>
      </div>
    </div>
  );
}
