/**
 * API response shapes. The wire format is snake_case to match the README's
 * data model; the client maps these to its own camelCase domain types.
 */

export interface ApiUser {
  id: number;
  avatar: string;
  first_name: string;
  last_name: string;
  age: number;
  nationality: string;
  hobbies: string[];
}

export interface PageInfo {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface Paginated<T> {
  items: T[];
  pageInfo: PageInfo;
}

export interface Facet {
  value: string;
  count: number;
}

export interface FacetsResponse {
  nationalities: Facet[];
  hobbies: Facet[];
}
