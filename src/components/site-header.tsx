import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/#discover", label: "Browse Events" },
  { href: "/tickets", label: "My Tickets" },
  { href: "/create-event", label: "Create Event" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-sand/90 dark:bg-basalt/90 backdrop-blur-md border-b border-basalt/10 dark:border-sand/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Wordmark with Perforated Ticket Notch */}
          <a href="#" className="flex items-center gap-2 group focus:outline-none">
            <div className="relative flex items-center bg-basalt dark:bg-coral-sunset text-sand-light px-3.5 py-1.5 rounded-lg font-display font-extrabold text-2xl tracking-tight transition-colors duration-300">
              <span>nipo</span>
              {/* Brass Gold check-in dot */}
              <span className="w-1.5 h-1.5 rounded-full bg-brass-gold ml-0.5 mb-2.5 animate-pulse" />
              {/* Perforated side notches on logo badge */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-sand dark:bg-basalt rounded-full transition-colors duration-300" />
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-sand dark:bg-basalt rounded-full transition-colors duration-300" />
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-basalt/80 dark:text-sand/80">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-teal-ocean dark:hover:text-brass-gold transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Theme Toggle + CTA */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              variant="coral"
              size="pill-sm"
              className="hidden sm:inline-flex hover:shadow-md"
              nativeButton={false}
              render={<Link href="/create-event" />}
            >
              Create Event
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
