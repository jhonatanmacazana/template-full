import { createContext, use, useSyncExternalStore } from "react";

import { getTheme, setTheme, subscribeTheme, type Theme } from "@/lib/theme";

type ThemeContextVal = { theme: Theme; setTheme: (val: Theme) => void };

const ThemeContext = createContext<ThemeContextVal | null>(null);

export function ThemeProvider({ children }: React.PropsWithChildren) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "light" as const);

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  const val = use(ThemeContext);
  if (!val) throw new Error("useTheme called outside of ThemeProvider!");
  return val;
}
