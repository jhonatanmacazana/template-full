const storageKey = "x-theme";

export type Theme = "light" | "dark";

const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return document.cookie.split("; ").includes(`${storageKey}=dark`) ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.cookie = `${storageKey}=${theme}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Runs before the first paint, the prerendered HTML is always light. */
export const themeScript = `if (document.cookie.split("; ").includes("${storageKey}=dark")) document.documentElement.className = "dark"`;
