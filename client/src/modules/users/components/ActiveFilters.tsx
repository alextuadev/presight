import { useUserFilters } from "../hooks/useUserFilters";
import { Chip } from "@/components/ui/Chip";

export function ActiveFilters({ total }: { total: number }) {
  const f = useUserFilters();
  const hasFilters = f.activeFilterCount > 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">
        <span className="font-semibold text-foreground tabular-nums">
          {total.toLocaleString()}
        </span>{" "}
        {total === 1 ? "person" : "people"}
      </span>

      {hasFilters && <span className="h-4 w-px bg-border" aria-hidden="true" />}

      {f.q && (
        <Chip tone="accent" onRemove={() => f.setQ("")} removeLabel="Clear search">
          “{f.q}”
        </Chip>
      )}
      {f.nationalities.map((value) => (
        <Chip
          key={`nat:${value}`}
          onRemove={() => f.toggleNationality(value)}
          removeLabel={`Remove ${value}`}
        >
          {value}
        </Chip>
      ))}
      {f.hobbies.map((value) => (
        <Chip
          key={`hob:${value}`}
          tone="accent"
          onRemove={() => f.toggleHobby(value)}
          removeLabel={`Remove ${value}`}
        >
          {value}
        </Chip>
      ))}

      {hasFilters && (
        <button
          type="button"
          onClick={f.clearAll}
          className="ml-1 text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
