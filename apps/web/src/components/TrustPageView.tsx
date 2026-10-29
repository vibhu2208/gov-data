import { SITE_NAME } from "@/lib/site";

export function TrustPageView({
  title,
  body,
}: {
  title: string;
  body: string[];
}) {
  return (
    <>
      <section className="border-b border-navy/5 bg-ivory">
        <div className="mx-auto max-w-3xl px-4 py-10 md:py-12">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
            {SITE_NAME}
          </p>
          <h1 className="font-display text-3xl font-bold text-navy">{title}</h1>
        </div>
      </section>
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-sm leading-relaxed text-charcoal/90">
        {body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </>
  );
}
