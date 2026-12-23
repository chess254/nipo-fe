import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ToastProvider } from "@/components/feedback/toast-provider";
import { DiscoveryProvider } from "@/components/discovery/discovery-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DiscoveryProvider>{children}</DiscoveryProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
