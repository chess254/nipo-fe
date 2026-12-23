export function SiteFooter() {
  return (
    <footer className="border-t border-basalt/10 dark:border-sand/10 py-12 bg-sand dark:bg-basalt transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <span className="font-display font-extrabold text-xl text-basalt dark:text-sand">
            nipo
          </span>
          <span className="text-basalt/40 dark:text-sand/40">•</span>
          <span className="text-xs font-mono text-basalt/65 dark:text-sand/65">
            Nairobi • Kampala • Kigali • Mombasa • Dar
          </span>
        </div>
        <p className="text-xs text-basalt/65 dark:text-sand/65">
          © 2026 Nipo Ticketing Ltd. In the room.
        </p>
      </div>
    </footer>
  );
}
