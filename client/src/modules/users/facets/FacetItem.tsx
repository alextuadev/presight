import { cn } from "@/lib/cn";

export interface FacetItemProps {
  label: string;
  count: number;
  selected: boolean;
  onToggle: () => void;
}

export function FacetItem({ label, count, selected, onToggle }: FacetItemProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "bg-accent-soft text-accent-soft-foreground"
          : "text-foreground hover:bg-surface-2",
      )}
    >
      <span
        className={cn(
          "grid h-4 w-4 shrink-0 place-items-center rounded border transition-colors",
          selected
            ? "border-accent bg-accent text-accent-foreground"
            : "border-border bg-surface",
        )}
      >
        {selected && (
          <svg
            viewBox="0 0 24 24"
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12l5 5 9-11" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span
        className={cn(
          "shrink-0 text-xs tabular-nums",
          selected ? "text-accent-soft-foreground" : "text-muted-2",
        )}
      >
        {count.toLocaleString()}
      </span>
    </button>
  );
}
