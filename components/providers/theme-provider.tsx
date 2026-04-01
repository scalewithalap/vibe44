"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

// Next.js 15+ / React 19 strict mode throws a warning about `<script>` tags inside components.
// `next-themes` intentionally injects a script to prevent theme flashing during hydration.
// We suppress this specific warning in development to keep the console clean as it is a false positive.
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("Encountered a script tag while rendering React component")
    ) {
      return;
    }
    originalError.apply(console, args);
  };
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
