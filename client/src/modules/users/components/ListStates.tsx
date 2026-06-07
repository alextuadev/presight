import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { USER_CARD_HEIGHT } from "./UserCard";

export function ListLoading({ count = 8 }: { count?: number }) {
  return (
    <div
      className="flex flex-col gap-3"
      aria-busy="true"
      aria-label="Loading people"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{ height: USER_CARD_HEIGHT }}
          className="flex items-center gap-4 rounded-lg border border-border bg-surface px-4"
        >
          <Skeleton className="h-13 w-13 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
            <div className="flex gap-1.5 pt-0.5">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatePanel({
  tone = "default",
  icon,
  title,
  description,
  action,
}: {
  tone?: "default" | "danger";
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const ring =
    tone === "danger"
      ? "border-danger/30 bg-danger/5"
      : "border-dashed border-border bg-surface";
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-lg border px-6 py-16 text-center ${ring}`}
    >
      <div
        className={
          tone === "danger"
            ? "grid h-12 w-12 place-items-center rounded-full bg-danger/10 text-danger"
            : "grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-muted"
        }
      >
        {icon}
      </div>
      <div className="space-y-1">
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function ListEmpty({ onClear }: { onClear?: () => void }) {
  return (
    <StatePanel
      icon={
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      }
      title="No people match your filters"
      description="Try removing a filter or changing your search."
      action={
        onClear && (
          <Button variant="outline" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        )
      }
    />
  );
}

export function ListError({ onRetry }: { onRetry?: () => void }) {
  return (
    <StatePanel
      tone="danger"
      icon={
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
      }
      title="Something went wrong"
      description="We couldn't load the directory."
      action={
        onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        )
      }
    />
  );
}
