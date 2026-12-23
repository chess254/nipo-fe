import { HeroSearch } from "@/components/hero/hero-search";
import { TicketMarquee } from "@/components/tickets/ticket-marquee";

export function Hero() {
  return (
    <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Tilted Brass Gold Sticker Badge */}
        <div className="inline-flex items-center gap-2 bg-brass-gold text-basalt font-mono font-bold text-xs uppercase tracking-widest px-4 py-1.5 rounded-md shadow-md transform -rotate-2 mb-6 border border-basalt/15">
          <span className="w-2 h-2 rounded-full bg-basalt" />
          <span>IN THE ROOM • EAST AFRICA</span>
        </div>

        {/* Main Editorial Headline */}
        <h1 className="font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl tracking-tight text-basalt dark:text-sand max-w-4xl mx-auto leading-[1.05] relative transition-colors duration-300">
          Your pass to
          <span className="relative inline-block">
            {" "}
            East Africa.
            <svg
              className="absolute -bottom-2 left-0 w-full h-3 text-teal-ocean/45 dark:text-brass-gold/60"
              viewBox="0 0 200 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 10C45 2 155 2 198 10"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-basalt/75 dark:text-sand/75 max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
          From rooftop amapiano in Westlands to coastal sunset festivals in
          Diani and tech summits in Kigali. Instant mobile money checkout, zero
          gate drama.
        </p>

        <HeroSearch />
      </div>

      <TicketMarquee />
    </section>
  );
}
