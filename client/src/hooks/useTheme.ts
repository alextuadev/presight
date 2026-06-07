import { useCallback, useState } from "react";

export type Theme = "light" | "dark";

function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/**
 * Reads/writes the `.dark` class on <html>. The initial class is set by the
 * no-flash script in index.html, so this just mirrors and toggles it.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const apply = useCallback((next: Theme) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* ignore storage failures (private mode, etc.) */
    }
    setTheme(next);
  }, []);

  const toggle = useCallback(
    () => apply(currentTheme() === "dark" ? "light" : "dark"),
    [apply],
  );

  return { theme, toggle };
}
