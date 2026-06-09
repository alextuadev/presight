import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchUsers } from "../api/users";
import type { UserFilters } from "../types";

export const USERS_PAGE_SIZE = 30;

/**
 * Infinite, paginated users query. The query key is the full filter+sort state,
 * so any change starts a fresh query from page 1. `getNextPageParam` derives the
 * next page from the server's `pageInfo.hasMore`.
 */
export function useUsersQuery(filters: UserFilters) {
  return useInfiniteQuery({
    queryKey: ["users", filters],
    queryFn: ({ pageParam, signal }) =>
      fetchUsers(filters, pageParam, USERS_PAGE_SIZE, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasMore ? lastPage.pageInfo.page + 1 : undefined,
  });
}
