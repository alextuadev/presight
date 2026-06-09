import { apiGet } from "@/api/client";
import type { ApiUser, PageInfo, Paginated } from "@/types/api";
import type { User, UserFilters } from "../types";

function toUser(u: ApiUser): User {
  return {
    id: u.id,
    avatar: u.avatar,
    firstName: u.first_name,
    lastName: u.last_name,
    age: u.age,
    nationality: u.nationality,
    hobbies: u.hobbies,
  };
}

export interface UsersPage {
  items: User[];
  pageInfo: PageInfo;
}

/** Fetches one page of users for the given filters + sort. */
export async function fetchUsers(
  filters: UserFilters,
  page: number,
  limit: number,
  signal?: AbortSignal,
): Promise<UsersPage> {
  const res = await apiGet<Paginated<ApiUser>>(
    "/api/users",
    {
      q: filters.q || undefined,
      nationality: filters.nationalities,
      hobby: filters.hobbies,
      sort: filters.sort,
      order: filters.order,
      page,
      limit,
    },
    signal,
  );

  return { items: res.items.map(toUser), pageInfo: res.pageInfo };
}
