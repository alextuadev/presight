import { useUserFilters } from "../hooks/useUserFilters";
import { SORT_FIELD_LABELS, SORT_FIELDS, type SortField } from "../types";
import { Button } from "@/components/ui/Button";

export function SortControls() {
  const { sort, order, setSort, toggleOrder } = useUserFilters();

  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor="sort-field" className="sr-only">
        Sort by
      </label>
      <div className="relative">
        <select
          id="sort-field"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortField)}
          className="h-9 cursor-pointer appearance-none rounded-md border border-border bg-surface pl-3 pr-8 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SORT_FIELDS.map((field) => (
            <option key={field} value={field}>
              {SORT_FIELD_LABELS[field]}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      <Button
        variant="outline"
        size="icon"
        onClick={toggleOrder}
        aria-label={`Sort ${order === "asc" ? "ascending" : "descending"}`}
        title={order === "asc" ? "Ascending" : "Descending"}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {order === "asc" ? (
            <path d="M12 19V5M5 12l7-7 7 7" />
          ) : (
            <path d="M12 5v14M5 12l7 7 7-7" />
          )}
        </svg>
      </Button>
    </div>
  );
}
