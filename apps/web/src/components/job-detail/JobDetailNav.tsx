"use client";

export type NavItem = { id: string; label: string };

type Props = {
  items: NavItem[];
  label: string;
  jumpLabel: string;
};

export function JobDetailNav({ items, label, jumpLabel }: Props) {
  if (!items.length) return null;

  return (
    <nav className="jd-nav" aria-label={label}>
      <p className="jd-nav__label">{label}</p>
      <label className="sr-only" htmlFor="jd-section-jump">
        {jumpLabel}
      </label>
      <select
        id="jd-section-jump"
        className="jd-nav-select"
        defaultValue=""
        onChange={(e) => {
          const id = e.target.value;
          if (!id) return;
          const el = document.getElementById(id);
          if (el) {
            const reduce = window.matchMedia(
              "(prefers-reduced-motion: reduce)"
            ).matches;
            el.scrollIntoView({
              behavior: reduce ? "auto" : "smooth",
              block: "start",
            });
          }
          e.currentTarget.value = "";
        }}
      >
        <option value="" disabled>
          {jumpLabel}
        </option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
      <ul className="jd-nav__list">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>{item.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
