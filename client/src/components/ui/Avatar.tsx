import { useState } from "react";
import { cn } from "@/lib/cn";

export interface AvatarProps {
  src: string;
  name: string;
  size?: number;
  className?: string;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Avatar({ src, name, size = 48, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-surface-2 text-muted ring-1 ring-border",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {failed ? (
        <span className="text-sm font-semibold">{initials(name)}</span>
      ) : (
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </span>
  );
}
