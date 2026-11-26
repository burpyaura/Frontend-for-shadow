"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useEffect, type ComponentProps } from "react";
import { useTheme } from "next-themes";

function SyncThemeAttribute() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme) document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  return null;
}

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      storageKey="shadow-play-theme-v2"
      enableSystem={false}
      disableTransitionOnChange
      {...props}
    >
      <SyncThemeAttribute />
      {children}
    </NextThemesProvider>
  );
}
