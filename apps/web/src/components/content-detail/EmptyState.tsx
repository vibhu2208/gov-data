type Props = {
  title?: string;
  message: string;
};

export function EmptyState({ title, message }: Props) {
  return (
    <div className="jd-panel" role="status">
      {title ? <h2 className="jd-panel__title">{title}</h2> : null}
      <p className="jd-empty">{message}</p>
    </div>
  );
}
