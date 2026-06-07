export const SORT_FIELDS = [
  "first_name",
  "last_name",
  "age",
  "nationality",
] as const;

export type SortField = (typeof SORT_FIELDS)[number];
export type SortOrder = "asc" | "desc";

export interface ListUsersParams {
  q: string;
  nationalities: string[];
  hobbies: string[];
  sort: SortField;
  order: SortOrder;
  page: number;
  limit: number;
}
