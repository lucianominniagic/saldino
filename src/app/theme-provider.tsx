"use client";

import type { ReactNode } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    dark: {
      palette: {
        background: {
          default: "#242830",
          paper: "#30353e",
        },
      },
    },
  },
  defaultColorScheme: "dark",
});

export function AppThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme} defaultMode="dark">
      {children}
    </ThemeProvider>
  );
}
