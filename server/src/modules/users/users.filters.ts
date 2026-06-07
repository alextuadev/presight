import { firstString, toStringArray, unique } from "../../lib/query";
import { escapeLike, placeholders } from "../../lib/sql";

export interface UserFilter {
  q: string;
  nationalities: string[];
  hobbies: string[];
}

/**
 * Parses the shared filter params (q / nationality / hobby) from an Express
 * query. Used by BOTH the list and facets controllers so they always filter
 * over the exact same set — the guarantee behind "facet counts match the list".
 */
export function parseUserFilter(query: Record<string, unknown>): UserFilter {
  return {
    q: (firstString(query.q) ?? "").trim().slice(0, 100),
    nationalities: unique(toStringArray(query.nationality)),
    hobbies: unique(toStringArray(query.hobby)),
  };
}

/**
 * Builds the WHERE clause (+ positional args) that selects the matching user
 * set, applying text + nationality(OR) + hobby(AND) filters together. Shared by
 * the list endpoint (Phase 4) and the facets endpoint (Phase 5).
 *
 * Callers must query `FROM users u JOIN nationalities n ON n.id = u.nationality_id`
 * (the clause references `u.first_name`, `u.last_name`, `u.id` and `n.name`).
 */
export function buildUserFilter(f: UserFilter): {
  where: string;
  args: (string | number)[];
} {
  const conditions: string[] = [];
  const args: (string | number)[] = [];

  // Text: case-insensitive match on first OR last name (LIKE is ASCII-CI).
  if (f.q) {
    conditions.push(
      "(u.first_name LIKE ? ESCAPE '\\' OR u.last_name LIKE ? ESCAPE '\\')",
    );
    const like = `%${escapeLike(f.q)}%`;
    args.push(like, like);
  }

  // Nationalities: OR (user is from ANY of the selected ones).
  if (f.nationalities.length) {
    conditions.push(`n.name IN (${placeholders(f.nationalities.length)})`);
    args.push(...f.nationalities);
  }

  // Hobbies: AND (user has ALL of the selected ones). Match users whose
  // distinct selected-hobby count equals the number requested.
  if (f.hobbies.length) {
    conditions.push(
      `u.id IN (
        SELECT uh.user_id
        FROM user_hobbies uh
        JOIN hobbies h ON h.id = uh.hobby_id
        WHERE h.name IN (${placeholders(f.hobbies.length)})
        GROUP BY uh.user_id
        HAVING COUNT(DISTINCT h.id) = ?
      )`,
    );
    args.push(...f.hobbies, f.hobbies.length);
  }

  return {
    where: conditions.length ? conditions.join(" AND ") : "1=1",
    args,
  };
}
