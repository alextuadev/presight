export type ClassValue = string | number | false | null | undefined;

/**
 * Minimal className joiner — no clsx/tailwind-merge dependency. Variants are
 * composed so they don't emit conflicting utilities; keep it that way.
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
