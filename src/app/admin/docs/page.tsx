import { Suspense } from "react";
import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AdminDocs } from "@/components/admin/admin-docs";

export const metadata = {
  title: "Platform Docs — nipo admin",
};

export default function AdminDocsPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <section className="max-w-4xl mx-auto px-6 py-16 text-center">
              <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
                Loading docs…
              </p>
            </section>
          }
        >
          <AdminDocs />
        </Suspense>
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
