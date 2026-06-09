import { useEffect, useMemo } from "react";
import { useUserFilters } from "./hooks/useUserFilters";
import { useUsersQuery } from "./hooks/useUsersQuery";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ActiveFilters } from "./components/ActiveFilters";
import { UserList } from "./components/UserList";
import { ListEmpty, ListError, ListLoading } from "./components/ListStates";
import type { UserFilters } from "./types";

export function UsersPage() {
  const { q, nationalities, hobbies, sort, order, clearAll } = useUserFilters();

  // Debounce only the text input so typing doesn't fire a request per keystroke.
  const debouncedQ = useDebouncedValue(q, 500);
  const filters = useMemo<UserFilters>(
    () => ({ q: debouncedQ, nationalities, hobbies, sort, order }),
    [debouncedQ, nationalities, hobbies, sort, order],
  );

  const query = useUsersQuery(filters);

  const items = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );
  const total = query.data?.pages[0]?.pageInfo.total ?? 0;

  // When the effective filter/sort set changes, jump back to the top of the list.
  const filterKey = JSON.stringify([debouncedQ, nationalities, hobbies, sort, order]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [filterKey]);

  return (
    <div className="flex flex-col gap-4">
      <ActiveFilters total={query.isSuccess ? total : 0} />

      {query.isPending ? (
        <ListLoading />
      ) : query.isError ? (
        <ListError onRetry={() => query.refetch()} />
      ) : items.length === 0 ? (
        <ListEmpty onClear={clearAll} />
      ) : (
        <UserList
          items={items}
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          fetchNextPage={query.fetchNextPage}
        />
      )}
    </div>
  );
}
