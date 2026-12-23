const ITEMS = [
  { label: "M-Pesa", dot: "bg-green-600" },
  { label: "Airtel Money", dot: "bg-red-600" },
  { label: "Instant Transfers", dot: "bg-teal-ocean dark:bg-brass-gold" },
  { label: "Zero Gate Drama", dot: "bg-coral-sunset" },
  { label: "Verified Hosts", dot: "bg-brass-gold" },
];

export function TrustStrip() {
  return (
    <section
      id="trust-strip"
      className="border-y border-basalt/10 dark:border-sand/10 bg-sand-light/70 dark:bg-basalt-surface/70 py-5 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center md:justify-between gap-x-8 gap-y-3 text-xs sm:text-sm font-mono font-semibold text-basalt/80 dark:text-sand/85">
          {ITEMS.map((item) => (
            <span key={item.label} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${item.dot}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
