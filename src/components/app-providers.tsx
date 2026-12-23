import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ToastProvider } from "@/components/feedback/toast-provider";
import { DiscoveryProvider } from "@/components/discovery/discovery-provider";
import { AppStoreProvider } from "@/components/store/app-store";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DiscoveryProvider>
          <AppStoreProvider>{children}</AppStoreProvider>
        </DiscoveryProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
