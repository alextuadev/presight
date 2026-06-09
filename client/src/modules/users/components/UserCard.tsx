import type { User } from '../types';
import { Avatar } from '@/components/ui/Avatar';
import { Chip } from '@/components/ui/Chip';

export const USER_CARD_HEIGHT = 96;

const MAX_VISIBLE_HOBBIES = 5;

export function UserCard({ user }: { user: User }) {
  const visible = user.hobbies.slice(0, MAX_VISIBLE_HOBBIES);
  const extra = user.hobbies.length - visible.length;
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <article
      data-test-id="user-card"
      style={{ height: USER_CARD_HEIGHT }}
      className="flex items-center gap-4 rounded-lg border border-border bg-surface px-4 transition-colors hover:bg-surface-2"
    >
      <Avatar src={user.avatar} name={fullName} size={52} />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-[15px] font-semibold text-foreground">{fullName}</h3>
          <span className="shrink-0 text-sm text-muted tabular-nums">
            {user.age}
            <span className="text-muted-2"> yrs</span>
          </span>
        </div>

        <p className="truncate text-sm text-muted">{user.nationality}</p>

        <div className="mt-1.5 flex items-center gap-1.5 overflow-hidden">
          {visible.map((hobby) => (
            <Chip data-test-id={`user-hobby-${hobby}`} key={hobby} tone="accent">
              {hobby}
            </Chip>
          ))}
          {extra > 0 && <Chip data-test-id="user-hobby-more">+{extra}</Chip>}
          {user.hobbies.length === 0 && (
            <span className="text-xs text-muted-2">No hobbies listed</span>
          )}
        </div>
      </div>
    </article>
  );
}
