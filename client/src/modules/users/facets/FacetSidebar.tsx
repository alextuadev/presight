import { useUserFilters } from "../hooks/useUserFilters";
import { MOCK_FACETS } from "../mock";
import { FacetGroup } from "./FacetGroup";

// Phase 1: facets come from mock data. Phase 7 wires this to `useFacetsQuery`,
// so counts reflect the active text + filter state from the server.
export function FacetSidebar() {
  const {
    nationalities,
    hobbies,
    toggleNationality,
    toggleHobby,
    clearNationalities,
    clearHobbies,
  } = useUserFilters();

  return (
    <div className="flex flex-col gap-4">
      <FacetGroup
        title="Nationalities"
        facets={MOCK_FACETS.nationalities}
        selected={nationalities}
        onToggle={toggleNationality}
        onClear={clearNationalities}
        emptyHint="No nationalities match."
      />
      <FacetGroup
        title="Hobbies"
        facets={MOCK_FACETS.hobbies}
        selected={hobbies}
        onToggle={toggleHobby}
        onClear={clearHobbies}
        emptyHint="No hobbies match."
      />
    </div>
  );
}
