import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppThemeProvider } from "./theme-provider";

export const metadata: Metadata = {
  title: "Saldino",
  description: "Gestione spese di famiglia",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" suppressHydrationWarning>
      <body>
        <InitColorSchemeScript defaultMode="dark" />
        <AppRouterCacheProvider>
          <AppThemeProvider>
            <CssBaseline />
            {children}
          </AppThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
