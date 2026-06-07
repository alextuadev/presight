/**
 * Generic helpers to read/validate Express query params (which arrive as
 * `string | string[] | undefined`). Domain modules compose these to parse their
 * own params — keeps validation forgiving (URL-driven state shouldn't 500 on a
 * stale value): unknown values fall back to safe defaults.
 */

/** First string value of a param (handles repeated keys / arrays). */
export function firstString(value: unknown): string | undefined {
  if (Array.isArray(value)) {
    return typeof value[0] === "string" ? value[0] : undefined;
  }
  return typeof value === "string" ? value : undefined;
}

/** Normalize a param to a string array (repeated keys → array, single → [one]). */
export function toStringArray(value: unknown): string[] {
  if (value == null) return [];
  const arr = Array.isArray(value) ? value : [value];
  return arr.filter((v): v is string => typeof v === "string" && v.length > 0);
}

export function unique(values: string[]): string[] {
  return [...new Set(values)];
}

/** Parse an int, clamping to [min, max]; non-numeric → fallback. */
export function clampInt(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  const s = firstString(value);
  const n = s !== undefined ? Number(s) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

/** Return `value` if it's one of `allowed`, else `fallback`. */
export function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  const s = firstString(value);
  return allowed.includes(s as T) ? (s as T) : fallback;
}
