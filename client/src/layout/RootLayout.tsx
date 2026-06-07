import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function RootLayout() {
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Header onOpenFilters={() => setFiltersOpen(true)} />

      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 sm:px-6 lg:px-8">
        <Sidebar open={filtersOpen} onClose={() => setFiltersOpen(false)} />

        <main className="min-w-0 flex-1 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
