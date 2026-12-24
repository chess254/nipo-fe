import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MyEventsClient } from "@/components/host/my-events-client";

export const metadata = {
  title: "My Events — nipo",
};

export default function MyEventsPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <MyEventsClient />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
