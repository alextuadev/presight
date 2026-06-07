/** Shared API response shapes, mirrored from the server's `types/api.ts`. */

/** User as it comes over the wire (snake_case). Mapped to the camelCase domain
 * `User` in the users fetcher. */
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
