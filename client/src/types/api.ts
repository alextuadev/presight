/** Shared API response shapes, mirrored from the server's `types/api.ts`. */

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
