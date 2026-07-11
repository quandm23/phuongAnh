import type { ChildrenProps } from "@/types/app";
import { AppContextProvider } from "./AppContext";
import { QueryProvider } from "./QueryProvider";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "@/components/ui/sonner";

export function AppProviders({ children }: ChildrenProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      storageKey="tinhhoa-theme"
    >
      <QueryProvider>
        <AppContextProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AppContextProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
