export interface User {
  id: number;
  avatar: string;
  firstName: string;
  lastName: string;
  age: number;
  nationality: string;
  hobbies: string[];
}

/** Sort fields use the API's snake_case names (they go straight into the query). */
export type SortField = "first_name" | "last_name" | "age" | "nationality";
export type SortOrder = "asc" | "desc";

export interface UserFilters {
  q: string;
  nationalities: string[];
  hobbies: string[];
  sort: SortField;
  order: SortOrder;
}

export const SORT_FIELDS: SortField[] = [
  "first_name",
  "last_name",
  "age",
  "nationality",
];

export const SORT_FIELD_LABELS: Record<SortField, string> = {
  first_name: "First name",
  last_name: "Last name",
  age: "Age",
  nationality: "Nationality",
};

export const DEFAULT_SORT: SortField = "last_name";
export const DEFAULT_ORDER: SortOrder = "asc";
