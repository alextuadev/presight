/** `?, ?, ?` for an N-length IN clause / VALUES list. */
export function placeholders(n: number): string {
  return Array.from({ length: n }, () => "?").join(", ");
}

/**
 * Escape LIKE wildcards so user input is matched literally. Use together with
 * `LIKE ? ESCAPE '\'` in the query.
 */
export function escapeLike(input: string): string {
  return input.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}
