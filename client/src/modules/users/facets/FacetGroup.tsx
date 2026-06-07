import type { Facet } from "@/types/api";
import { Skeleton } from "@/components/ui/Skeleton";
import { FacetItem } from "./FacetItem";

export interface FacetGroupProps {
  title: string;
  facets: Facet[];
  selected: string[];
  onToggle: (value: string) => void;
  onClear: () => void;
  loading?: boolean;
  emptyHint?: string;
}

export function FacetGroup({
  title,
  facets,
  selected,
  onToggle,
  onClear,
  loading = false,
  emptyHint = "No options match.",
}: FacetGroupProps) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
          {title}
        </h3>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear ({selected.length})
          </button>
        )}
      </header>

      <div className="max-h-72 overflow-y-auto p-1.5">
        {loading ? (
          <div className="space-y-1.5 p-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-full" />
            ))}
          </div>
        ) : facets.length === 0 ? (
          <p className="px-2.5 py-4 text-sm text-muted">{emptyHint}</p>
        ) : (
          facets.map((facet) => (
            <FacetItem
              key={facet.value}
              label={facet.value}
              count={facet.count}
              selected={selected.includes(facet.value)}
              onToggle={() => onToggle(facet.value)}
            />
          ))
        )}
      </div>
    </section>
  );
}
