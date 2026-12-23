export function EventDetailSkeleton() {
  return (
    <div aria-hidden className="pb-24">
      <div className="h-64 sm:h-80 bg-basalt/10 dark:bg-sand/10 animate-pulse" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-28 sm:-mt-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm"
              >
                <div className="h-7 w-40 bg-basalt/10 dark:bg-sand/10 rounded animate-pulse" />
                <div className="mt-4 space-y-3">
                  <div className="h-4 w-full bg-basalt/10 dark:bg-sand/10 rounded animate-pulse" />
                  <div className="h-4 w-11/12 bg-basalt/10 dark:bg-sand/10 rounded animate-pulse" />
                  <div className="h-4 w-4/5 bg-basalt/10 dark:bg-sand/10 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-lg p-6">
              <div className="h-5 w-24 bg-basalt/10 dark:bg-sand/10 rounded animate-pulse" />
              <div className="mt-5 space-y-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-20 rounded-xl bg-basalt/10 dark:bg-sand/10 animate-pulse"
                  />
                ))}
              </div>
              <div className="mt-5 h-12 rounded-xl bg-coral-sunset/30 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
