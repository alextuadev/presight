import { apiGet } from "@/api/client";
import type { FacetsResponse } from "@/types/api";

export interface FacetFilter {
  q: string;
  nationalities: string[];
  hobbies: string[];
}

/** Top-20 facets for the active filters (depends on filters only, not sort/page). */
export async function fetchFacets(
  filter: FacetFilter,
  signal?: AbortSignal,
): Promise<FacetsResponse> {
  return apiGet<FacetsResponse>(
    "/api/facets",
    {
      q: filter.q || undefined,
      nationality: filter.nationalities,
      hobby: filter.hobbies,
    },
    signal,
  );
}
