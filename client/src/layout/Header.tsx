import { Link } from "react-router-dom";
import { useUserFilters } from "@/modules/users/hooks/useUserFilters";
import { SearchInput } from "@/modules/users/components/SearchInput";
import { SortControls } from "@/modules/users/components/SortControls";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";

export interface HeaderProps {
  onOpenFilters: () => void;
}

export function Header({ onOpenFilters }: HeaderProps) {
  const { activeFilterCount } = useUserFilters();
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <Logo />
          <span className="font-display text-xl tracking-tight">
            People<span className="text-accent">.</span>Directory
          </span>
        </Link>

        <div className="mx-auto hidden w-full max-w-xl sm:block">
          <SearchInput />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:block">
            <SortControls />
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            <ThemeIcon theme={theme} />
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={onOpenFilters}
          >
            Filters
            {activeFilterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-accent-foreground tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Search drops to its own row on the smallest screens. */}
      <div className="px-4 pb-3 sm:hidden">
        <SearchInput />
      </div>
    </header>
  );
}

function Logo() {
  return (
    <span
      className="grid h-8 w-8 place-items-center rounded-md bg-accent text-accent-foreground"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
        <path d="M16 6.2a3 3 0 0 1 0 5.6" />
        <path d="M17.5 19a5.5 5.5 0 0 0-2.2-4.4" />
      </svg>
    </span>
  );
}

function ThemeIcon({ theme }: { theme: "light" | "dark" }) {
  if (theme === "dark") {
    return (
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
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    );
  }
  return (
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
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
