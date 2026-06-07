import { useMemo, useState } from "react";
import { useUserFilters } from "./hooks/useUserFilters";
import { ActiveFilters } from "./components/ActiveFilters";
import { UserList } from "./components/UserList";
import { ListEmpty, ListError, ListLoading } from "./components/ListStates";
import { MOCK_USERS } from "./mock";

type DemoState = "ready" | "loading" | "empty" | "error";

export function UsersPage() {
  const f = useUserFilters();
  const [demo, setDemo] = useState<DemoState>("ready");

  const users = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return MOCK_USERS.filter((u) => {
      if (q && !`${u.firstName} ${u.lastName}`.toLowerCase().includes(q))
        return false;
      if (f.nationalities.length && !f.nationalities.includes(u.nationality))
        return false;
      if (f.hobbies.length && !f.hobbies.every((h) => u.hobbies.includes(h)))
        return false;
      return true;
    });
  }, [f.q, f.nationalities, f.hobbies]);

  const showEmpty = demo === "empty" || (demo === "ready" && users.length === 0);

  return (
    <div className="flex flex-col gap-4">
      <ActiveFilters total={demo === "ready" ? users.length : 0} />

      {demo === "loading" ? (
        <ListLoading />
      ) : demo === "error" ? (
        <ListError onRetry={() => setDemo("ready")} />
      ) : showEmpty ? (
        <ListEmpty onClear={f.clearAll} />
      ) : (
        <UserList users={users} />
      )}
    </div>
  );
}
