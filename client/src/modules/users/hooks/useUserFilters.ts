import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  DEFAULT_ORDER,
  DEFAULT_SORT,
  SORT_FIELDS,
  type SortField,
  type SortOrder,
  type UserFilters,
} from "../types";

// Query-string keys. Arrays use repeated keys (?nationality=A&nationality=B).
const KEY = {
  q: "q",
  nationality: "nationality",
  hobby: "hobby",
  sort: "sort",
  order: "order",
} as const;

function parseSort(value: string | null): SortField {
  return SORT_FIELDS.includes(value as SortField)
    ? (value as SortField)
    : DEFAULT_SORT;
}

function parseOrder(value: string | null): SortOrder {
  return value === "desc" ? "desc" : DEFAULT_ORDER;
}

function toggleValue(params: URLSearchParams, key: string, value: string): void {
  const existing = params.getAll(key);
  params.delete(key);
  const next = existing.includes(value)
    ? existing.filter((v) => v !== value)
    : [...existing, value];
  for (const v of next) params.append(key, v);
}

export interface UseUserFilters extends UserFilters {
  setQ: (q: string) => void;
  setSort: (sort: SortField) => void;
  setOrder: (order: SortOrder) => void;
  toggleOrder: () => void;
  toggleNationality: (value: string) => void;
  toggleHobby: (value: string) => void;
  clearNationalities: () => void;
  clearHobbies: () => void;
  clearAll: () => void;
  activeFilterCount: number;
}

/**
 * Single source of truth for filter/sort/search state, backed by the URL query
 * string — so reloading or sharing the URL restores the exact view. Header,
 * sidebar and the list all read/write through this hook.
 */
export function useUserFilters(): UseUserFilters {
  const [params, setParams] = useSearchParams();

  const filters = useMemo<UserFilters>(
    () => ({
      q: params.get(KEY.q) ?? "",
      nationalities: params.getAll(KEY.nationality),
      hobbies: params.getAll(KEY.hobby),
      sort: parseSort(params.get(KEY.sort)),
      order: parseOrder(params.get(KEY.order)),
    }),
    [params],
  );

  // `replace: true` keeps filter tweaks out of the back-button history.
  const update = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const setQ = useCallback(
    (q: string) =>
      update((p) => (q ? p.set(KEY.q, q) : p.delete(KEY.q))),
    [update],
  );

  const setSort = useCallback(
    (sort: SortField) =>
      update((p) =>
        sort === DEFAULT_SORT ? p.delete(KEY.sort) : p.set(KEY.sort, sort),
      ),
    [update],
  );

  const setOrder = useCallback(
    (order: SortOrder) =>
      update((p) =>
        order === DEFAULT_ORDER ? p.delete(KEY.order) : p.set(KEY.order, order),
      ),
    [update],
  );

  const toggleOrder = useCallback(
    () => setOrder(filters.order === "asc" ? "desc" : "asc"),
    [filters.order, setOrder],
  );

  const toggleNationality = useCallback(
    (value: string) => update((p) => toggleValue(p, KEY.nationality, value)),
    [update],
  );

  const toggleHobby = useCallback(
    (value: string) => update((p) => toggleValue(p, KEY.hobby, value)),
    [update],
  );

  const clearNationalities = useCallback(
    () => update((p) => p.delete(KEY.nationality)),
    [update],
  );

  const clearHobbies = useCallback(
    () => update((p) => p.delete(KEY.hobby)),
    [update],
  );

  const clearAll = useCallback(
    () =>
      update((p) => {
        p.delete(KEY.q);
        p.delete(KEY.nationality);
        p.delete(KEY.hobby);
      }),
    [update],
  );

  const activeFilterCount =
    filters.nationalities.length +
    filters.hobbies.length +
    (filters.q ? 1 : 0);

  return {
    ...filters,
    setQ,
    setSort,
    setOrder,
    toggleOrder,
    toggleNationality,
    toggleHobby,
    clearNationalities,
    clearHobbies,
    clearAll,
    activeFilterCount,
  };
}
