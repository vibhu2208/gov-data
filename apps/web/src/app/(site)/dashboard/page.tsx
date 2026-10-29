import Link from "next/link";
import { redirect } from "next/navigation";
import { PAGE_TYPE_LABEL } from "@/lib/content/page-types";
import { contentPath, formatDate, fieldStr } from "@/lib/jobs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const [follows, notifications] = await Promise.all([
    prisma.userRecruitment.findMany({
      where: { userId: user.id },
      include: {
        recruitment: {
          select: {
            id: true,
            slug: true,
            title: true,
            department: true,
            pageType: true,
            status: true,
            verifiedAt: true,
            fields: true,
            summary: true,
            children: {
              where: { status: { in: ["published", "closed"] } },
              select: { id: true },
              take: 5,
            },
          },
        },
      },
      orderBy: { followedAt: "desc" },
    }),
    prisma.userNotification.findMany({
      where: { userId: user.id },
      include: {
        update: {
          select: {
            id: true,
            slug: true,
            title: true,
            pageType: true,
            summary: true,
            verifiedAt: true,
            parentJob: {
              select: { title: true, slug: true, pageType: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  const following = follows.filter((f) => f.isFollowing);
  const saved = follows.filter((f) => f.isBookmarked);
  const applications = follows.filter(
    (f) => f.applicationStatus === "applied" || f.applicationStatus === "interested"
  );

  const deadlines = following
    .map((f) => {
      const fields = (f.recruitment.fields as Record<string, unknown>) || {};
      const lastDate = fieldStr(
        fields,
        "lastDate",
        "applicationEnd",
        "examDate"
      );
      const isEstimate = Boolean(
        fields.lastDateIsEstimate || fields.examDateIsEstimate
      );
      return {
        id: f.recruitment.id,
        title: f.recruitment.title,
        href: contentPath(f.recruitment.pageType, f.recruitment.slug),
        date: lastDate,
        isEstimate,
        label: fieldStr(fields, "examDate")
          ? "Exam / event"
          : "Application deadline",
      };
    })
    .filter((d) => d.date)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-terracotta">
            Dashboard
          </p>
          <h1 className="font-display text-3xl font-bold text-navy">
            Hello{user.name ? `, ${user.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-charcoal/70">{user.email}</p>
        </div>
        <LogoutButton />
      </header>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-navy">My Timeline</h2>
          {unread > 0 ? (
            <span className="rounded bg-terracotta/15 px-2 py-0.5 text-xs font-semibold text-terracotta">
              {unread} unread
            </span>
          ) : null}
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-charcoal/70">
            No updates yet. Follow recruitments to build your timeline.
          </p>
        ) : (
          <ul className="space-y-3">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`card-panel ${n.isRead ? "opacity-80" : "border-terracotta/40"}`}
              >
                <div className="mb-1 flex flex-wrap gap-2 text-xs">
                  <span className="rounded bg-navy/10 px-2 py-0.5 font-semibold text-navy">
                    {PAGE_TYPE_LABEL[n.update.pageType].en}
                  </span>
                  {!n.isRead ? (
                    <span className="rounded bg-terracotta px-2 py-0.5 font-semibold text-white">
                      New
                    </span>
                  ) : null}
                  <span className="text-charcoal/60">
                    {formatDate(n.createdAt)}
                  </span>
                </div>
                <Link
                  href={contentPath(n.update.pageType, n.update.slug)}
                  className="font-semibold text-navy hover:underline"
                >
                  {n.update.title}
                </Link>
                {n.update.parentJob ? (
                  <p className="mt-1 text-sm text-charcoal/70">
                    Related:{" "}
                    <Link
                      href={contentPath(
                        n.update.parentJob.pageType,
                        n.update.parentJob.slug
                      )}
                      className="underline"
                    >
                      {n.update.parentJob.title}
                    </Link>
                  </p>
                ) : null}
                {n.update.summary ? (
                  <p className="mt-1 text-sm text-charcoal/80 line-clamp-2">
                    {n.update.summary}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-navy">
          My Recruitments ({following.length})
        </h2>
        {following.length === 0 ? (
          <p className="text-sm text-charcoal/70">
            Browse{" "}
            <Link href="/jobs" className="text-terracotta underline">
              jobs
            </Link>{" "}
            and follow recruitments you care about.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {following.map((f) => (
              <li key={f.id} className="card-panel">
                <Link
                  href={contentPath(
                    f.recruitment.pageType,
                    f.recruitment.slug
                  )}
                  className="font-semibold text-navy hover:underline"
                >
                  {f.recruitment.title}
                </Link>
                <p className="mt-1 text-xs text-charcoal/60">
                  {f.recruitment.department || "—"} ·{" "}
                  {f.recruitment.children.length} recent updates linked
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-navy">
          Upcoming deadlines
        </h2>
        {deadlines.length === 0 ? (
          <p className="text-sm text-charcoal/70">
            No confirmed dates on followed recruitments yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {deadlines.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-baseline justify-between gap-2 border-b border-charcoal/10 py-2 text-sm"
              >
                <Link href={d.href} className="font-medium text-navy hover:underline">
                  {d.title}
                </Link>
                <span className="text-charcoal/75">
                  {d.label}: <strong>{formatDate(d.date)}</strong>
                  {d.isEstimate ? " (estimate)" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-semibold text-navy">
            My applications ({applications.length})
          </h2>
          <p className="mb-2 text-xs text-charcoal/60">
            Self-reported status only — not verified with official portals.
          </p>
          {applications.length === 0 ? (
            <p className="text-sm text-charcoal/70">None marked yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {applications.map((f) => (
                <li key={f.id}>
                  <Link
                    href={contentPath(
                      f.recruitment.pageType,
                      f.recruitment.slug
                    )}
                    className="text-navy hover:underline"
                  >
                    {f.recruitment.title}
                  </Link>
                  <span className="ml-2 text-charcoal/60">
                    ({f.applicationStatus})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-navy">
            Saved ({saved.length})
          </h2>
          {saved.length === 0 ? (
            <p className="text-sm text-charcoal/70">No bookmarks yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {saved.map((f) => (
                <li key={f.id}>
                  <Link
                    href={contentPath(
                      f.recruitment.pageType,
                      f.recruitment.slug
                    )}
                    className="text-navy hover:underline"
                  >
                    {f.recruitment.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="rounded border border-charcoal/25 px-3 py-1.5 text-sm font-medium text-charcoal hover:bg-ivory"
      >
        Log out
      </button>
    </form>
  );
}

async function logoutAction() {
  "use server";
  const { cookies } = await import("next/headers");
  const { userSessionCookieName } = await import("@/lib/user-auth");
  const { redirect } = await import("next/navigation");
  const jar = await cookies();
  jar.set(userSessionCookieName(), "", { path: "/", maxAge: 0 });
  redirect("/");
}
