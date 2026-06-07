import { getDb } from "../../db/connection";
import type { Facet, FacetsResponse } from "../../types/api";
import { buildUserFilter, type UserFilter } from "../users/users.filters";

const TOP_N = 20;

/**
 * Top-20 nationalities and hobbies computed over the SAME filtered user set the
 * list endpoint produces (text + nationality + hobby filters) — not the global
 * dataset. Reuses `buildUserFilter` so the counts always match the list.
 *
 * Each facet is ordered `count DESC, value ASC` (deterministic) and capped at 20.
 */
export function getFacets(filter: UserFilter): FacetsResponse {
  const db = getDb();
  const { where, args } = buildUserFilter(filter);

  // Users per nationality within the filtered set.
  const nationalities = db
    .prepare(
      `SELECT n.name AS value, COUNT(*) AS count
       FROM users u
       JOIN nationalities n ON n.id = u.nationality_id
       WHERE ${where}
       GROUP BY n.id
       ORDER BY count DESC, value ASC
       LIMIT ${TOP_N}`,
    )
    .all(...args) as Facet[];

  // How many of the filtered users have each hobby.
  const hobbies = db
    .prepare(
      `SELECT h.name AS value, COUNT(*) AS count
       FROM users u
       JOIN nationalities n ON n.id = u.nationality_id
       JOIN user_hobbies uh ON uh.user_id = u.id
       JOIN hobbies h ON h.id = uh.hobby_id
       WHERE ${where}
       GROUP BY h.id
       ORDER BY count DESC, value ASC
       LIMIT ${TOP_N}`,
    )
    .all(...args) as Facet[];

  return { nationalities, hobbies };
}
