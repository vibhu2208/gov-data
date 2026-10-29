import type { ReactNode } from "react";
import type { CategoryIconName } from "@/lib/categories";

const paths: Record<CategoryIconName, ReactNode> = {
  briefcase: (
    <>
      <path d="M8 7V5.8A1.8 1.8 0 0 1 9.8 4h4.4A1.8 1.8 0 0 1 16 5.8V7" />
      <rect x="4" y="7" width="16" height="13" rx="2" />
      <path d="M4 12h16" />
    </>
  ),
  "id-card": (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="12" r="2" />
      <path d="M14 10h5M14 14h5" />
    </>
  ),
  result: (
    <>
      <path d="M8 3h6l5 5v13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v5h5M9 13l2 2 4-4" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="12" r="3.5" />
      <path d="M11.5 12H21v3M16 12v3" />
    </>
  ),
  book: (
    <>
      <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z" />
      <path d="M5 20a3 3 0 0 1 3-3h13" />
    </>
  ),
  graduation: (
    <>
      <path d="M3 10 12 5l9 5-9 5-9-5Z" />
      <path d="M7 12.5v4.2c0 .6 2.2 2.3 5 2.3s5-1.7 5-2.3v-4.2" />
      <path d="M21 10v6" />
    </>
  ),
  badge: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M8.5 13.2 7 21l5-2.5L17 21l-1.5-7.8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M15.2 19a4.4 4.4 0 0 1 5.8-3.6" />
    </>
  ),
  megaphone: (
    <>
      <path d="M4 11v2a2 2 0 0 0 2 2h1l8 4V5L7 9H6a2 2 0 0 0-2 2Z" />
      <path d="M7 15.5V19" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 8h.01" />
    </>
  ),
};

export function CategoryIcon({
  name,
  className = "h-6 w-6",
}: {
  name: CategoryIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
