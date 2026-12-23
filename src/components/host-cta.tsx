"use client";

import { useToast } from "@/components/feedback/toast-provider";

export function HostCta() {
  const { showToast } = useToast();

  return (
    <section
      id="hosts"
      className="py-10 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="relative bg-basalt dark:bg-basalt-surface text-sand-light rounded-3xl overflow-hidden px-6 py-14 sm:px-14 sm:py-20 shadow-2xl border border-transparent dark:border-sand/15 transition-colors duration-300">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 pattern-teal opacity-25 hidden lg:block" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 bg-brass-gold text-basalt font-mono font-bold text-[11px] uppercase tracking-wider px-3 py-1 rounded-md mb-6">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            Verified Host Program
          </span>

          <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">
            Host on Nipo.
            <br />
            Get paid faster.
          </h2>
          <p className="mt-5 text-sand/80 text-base sm:text-lg leading-relaxed">
            Launch your event page in 3 minutes, track real-time door
            check-ins, and receive instant mobile-money payouts without chasing
            spreadsheets.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={() =>
                showToast(
                  "Welcome! Our East Africa host onboarding team will reach out.",
                )
              }
              className="bg-coral-sunset hover:bg-coral-dark text-sand-light font-display font-bold px-8 py-4 rounded-full transition-all shadow-lg active:scale-95"
            >
              Launch Your Event
            </button>
            <button
              type="button"
              onClick={() =>
                showToast("Sample promoter dashboard preview coming soon!")
              }
              className="border border-sand/30 hover:border-sand text-sand-light font-display font-semibold px-8 py-4 rounded-full transition-all"
            >
              Talk to Our Team
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
