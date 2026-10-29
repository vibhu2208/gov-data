import type { OfficialDocument } from "@/lib/content/types";

type Props = {
  action: OfficialDocument | null | undefined;
};

export function ResponsiveActionArea({ action }: Props) {
  if (!action?.href) return null;
  return (
    <div className="cd-action-bar" role="region" aria-label="Primary action">
      <div className="cd-action-bar__inner">
        <a
          href={action.href}
          target="_blank"
          rel="noopener noreferrer"
          className="jd-btn jd-btn--primary"
          aria-label={`${action.label} (official, opens in new tab)`}
        >
          <span>{action.label}</span>
          <span className="jd-btn__ext" aria-hidden="true">
            ↗
          </span>
        </a>
      </div>
    </div>
  );
}
