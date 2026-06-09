import { useQuery } from "@tanstack/react-query";
import { fetchFacets, type FacetFilter } from "../api/facets";

/** Top-20 facet counts for the active filters; refreshes whenever they change. */
export function useFacetsQuery(filter: FacetFilter) {
  return useQuery({
    queryKey: ["facets", filter],
    queryFn: ({ signal }) => fetchFacets(filter, signal),
  });
}
