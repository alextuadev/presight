import { useMemo } from "react";
import { useUserFilters } from "../hooks/useUserFilters";
import { useFacetsQuery } from "../hooks/useFacetsQuery";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { FacetGroup } from "./FacetGroup";

export function FacetSidebar() {
  const {
    q,
    nationalities,
    hobbies,
    toggleNationality,
    toggleHobby,
    clearNationalities,
    clearHobbies,
  } = useUserFilters();

  const debouncedQ = useDebouncedValue(q, 600);
  const filter = useMemo(
    () => ({ q: debouncedQ, nationalities, hobbies }),
    [debouncedQ, nationalities, hobbies],
  );

  const { data, isPending, isError } = useFacetsQuery(filter);

  return (
    <div className="flex flex-col gap-4">
      <FacetGroup
        title="Nationalities"
        facets={data?.nationalities ?? []}
        selected={nationalities}
        onToggle={toggleNationality}
        onClear={clearNationalities}
        loading={isPending}
        emptyHint={isError ? "Couldn't load nationalities." : "No nationalities match."}
      />
      <FacetGroup
        title="Hobbies"
        facets={data?.hobbies ?? []}
        selected={hobbies}
        onToggle={toggleHobby}
        onClear={clearHobbies}
        loading={isPending}
        emptyHint={isError ? "Couldn't load hobbies." : "No hobbies match."}
      />
    </div>
  );
}
