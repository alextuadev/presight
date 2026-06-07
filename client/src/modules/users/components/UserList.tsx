import type { User } from "../types";
import { UserCard } from "./UserCard";

// Phase 1: a plain stacked list. Phase 6 swaps this for a virtualized,
// infinitely-scrolling implementation backed by `useInfiniteQuery`.
export function UserList({ users }: { users: User[] }) {
  return (
    <div className="flex flex-col gap-3">
      {users.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
