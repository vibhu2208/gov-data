import type { ReactNode } from "react";

type Props = {
  id: string;
  title: string;
  children: ReactNode;
  lead?: string;
};

export function ContentPanel({ id, title, children, lead }: Props) {
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      {lead ? <p className="jd-panel__lead">{lead}</p> : null}
      {children}
    </section>
  );
}
