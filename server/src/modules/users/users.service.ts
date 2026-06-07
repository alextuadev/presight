import { getDb } from "../../db/connection";
import { placeholders } from "../../lib/sql";
import type { ApiUser, Paginated } from "../../types/api";
import { buildUserFilter } from "./users.filters";
import type { ListUsersParams, SortField } from "./users.types";

// Maps the public sort field to its SQL expression (nationality sorts by the
// joined name, not the FK id).
const SORT_COLUMNS: Record<SortField, string> = {
  first_name: "u.first_name",
  last_name: "u.last_name",
  age: "u.age",
  nationality: "n.name",
};

const TEXT_SORTS = new Set<SortField>([
  "first_name",
  "last_name",
  "nationality",
]);

interface UserRow {
  id: number;
  avatar: string;
  first_name: string;
  last_name: string;
  age: number;
  nationality: string;
}

export function listUsers(params: ListUsersParams): Paginated<ApiUser> {
  const db = getDb();
  const { where, args } = buildUserFilter(params);

  const FROM = "FROM users u JOIN nationalities n ON n.id = u.nationality_id";

  const total = (
    db
      .prepare(`SELECT COUNT(*) AS c ${FROM} WHERE ${where}`)
      .get(...args) as { c: number }
  ).c;

  // Deterministic order: chosen field, then `id` as the final tie-breaker, so
  // OFFSET/LIMIT paging never duplicates or skips a user.
  const dir = params.order === "desc" ? "DESC" : "ASC";
  const collate = TEXT_SORTS.has(params.sort) ? " COLLATE NOCASE" : "";
  const orderBy = `${SORT_COLUMNS[params.sort]}${collate} ${dir}, u.id ASC`;
  const offset = (params.page - 1) * params.limit;

  const rows = db
    .prepare(
      `SELECT u.id, u.avatar, u.first_name, u.last_name, u.age, n.name AS nationality
       ${FROM}
       WHERE ${where}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
    )
    .all(...args, params.limit, offset) as UserRow[];

  const hobbiesByUser = fetchHobbiesFor(rows.map((r) => r.id));

  const items: ApiUser[] = rows.map((r) => ({
    id: r.id,
    avatar: r.avatar,
    first_name: r.first_name,
    last_name: r.last_name,
    age: r.age,
    nationality: r.nationality,
    hobbies: hobbiesByUser.get(r.id) ?? [],
  }));

  return {
    items,
    pageInfo: {
      page: params.page,
      limit: params.limit,
      total,
      hasMore: params.page * params.limit < total,
    },
  };
}

/** One query for the whole page's hobbies, grouped by user (avoids N+1). */
function fetchHobbiesFor(userIds: number[]): Map<number, string[]> {
  const byUser = new Map<number, string[]>();
  if (userIds.length === 0) return byUser;

  const rows = getDb()
    .prepare(
      `SELECT uh.user_id AS userId, h.name AS name
       FROM user_hobbies uh
       JOIN hobbies h ON h.id = uh.hobby_id
       WHERE uh.user_id IN (${placeholders(userIds.length)})
       ORDER BY h.name COLLATE NOCASE`,
    )
    .all(...userIds) as { userId: number; name: string }[];

  for (const row of rows) {
    const list = byUser.get(row.userId);
    if (list) list.push(row.name);
    else byUser.set(row.userId, [row.name]);
  }
  return byUser;
}
