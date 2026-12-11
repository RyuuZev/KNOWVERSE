import Link from "next/link";

export function Pager({
  page,
  pages,
  basePath,
  params,
  labels
}: {
  page: number;
  pages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
  labels: { prev: string; next: string; of: string };
}) {
  if (pages <= 1) return null;

  const href = (target: number) => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) if (value) sp.set(key, value);
    if (target > 1) sp.set("page", String(target));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav className="pager" aria-label={labels.of}>
      {page > 1 ? (
        <Link className="btn btn-sm btn-outline" href={href(page - 1)} rel="prev">
          {labels.prev}
        </Link>
      ) : (
        <span className="btn btn-sm btn-outline is-disabled" aria-disabled="true">
          {labels.prev}
        </span>
      )}
      <span className="pager-count">{labels.of}</span>
      {page < pages ? (
        <Link className="btn btn-sm btn-outline" href={href(page + 1)} rel="next">
          {labels.next}
        </Link>
      ) : (
        <span className="btn btn-sm btn-outline is-disabled" aria-disabled="true">
          {labels.next}
        </span>
      )}
    </nav>
  );
}
