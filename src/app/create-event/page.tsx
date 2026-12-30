import { Suspense } from "react";
import type { Metadata } from "next";
import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CreateEventForm } from "@/components/host/create-event-form";

export const metadata: Metadata = {
  title: "Create Event — nipo",
  description:
    "Launch your event on Nipo. Instant mobile money checkout and real-time door check-ins across East Africa.",
};

export default function CreateEventPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <section className="pt-14 pb-8 sm:pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-teal-ocean dark:text-brass-gold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-coral-sunset" />
            Verified Host Program
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-basalt dark:text-sand mt-2">
            Create your event
          </h1>
          <p className="mt-3 text-basalt/70 dark:text-sand/70 max-w-2xl">
            Fill in the details, pick a poster style, set your tiers — your
            event goes live on Nipo instantly with M-Pesa &amp; Airtel Money
            checkout built in.
          </p>
        </section>
        <section className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-96 rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse" />
            }
          >
            <CreateEventForm />
          </Suspense>
        </section>
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
