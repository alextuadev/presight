import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import type { User } from "../types";
import { UserCard, USER_CARD_HEIGHT } from "./UserCard";
import { Spinner } from "@/components/ui/Spinner";

const GAP = 12; // matches the old `gap-3`; baked into the row height
const ROW_HEIGHT = USER_CARD_HEIGHT + GAP;

export interface UserListProps {
  items: User[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

export function UserList({
  items,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: UserListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // The list isn't at the top of the page (header + active filters sit above),
  // so the window virtualizer needs that offset to map scroll → visible rows.
  const [scrollMargin, setScrollMargin] = useState(0);
  useLayoutEffect(() => {
    const measure = () => setScrollMargin(listRef.current?.offsetTop ?? 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    scrollMargin,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // Infinite scroll: load the next page once the last row is rendered.
  useEffect(() => {
    const last = virtualItems.at(-1);
    if (
      last &&
      last.index >= items.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [virtualItems, items.length, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div>
      <div
        ref={listRef}
        style={{ height: virtualizer.getTotalSize(), position: "relative", width: "100%" }}
      >
        {virtualItems.map((vi) => (
          <div
            key={vi.key}
            data-index={vi.index}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: ROW_HEIGHT,
              transform: `translateY(${vi.start - scrollMargin}px)`,
            }}
          >
            <UserCard user={items[vi.index]} />
          </div>
        ))}
      </div>

      {isFetchingNextPage && (
        <div className="flex justify-center py-4 text-muted">
          <Spinner />
        </div>
      )}
    </div>
  );
}
