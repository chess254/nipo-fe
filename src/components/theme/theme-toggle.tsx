"use client";

import { useTheme } from "@/components/theme/theme-provider";
import { useToast } from "@/components/feedback/toast-provider";

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const handleToggle = () => {
    toggleTheme();
    showToast(
      !isDark
        ? "Coastal Dusk Dark Mode enabled"
        : "Coastal Dusk Light Mode enabled",
    );
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle Light/Dark Mode"
      className="relative inline-flex items-center w-16 h-9 rounded-full p-1 bg-basalt/10 dark:bg-basalt-surface border border-basalt/15 dark:border-sand/20 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-brass-gold/60"
    >
      <span className="absolute left-1 dark:left-8 w-7 h-7 rounded-full bg-sand-light dark:bg-coral-sunset shadow-sm flex items-center justify-center transition-all duration-300 ease-out">
        <svg
          className="w-4 h-4 text-brass-gold block dark:hidden"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
        <svg
          className="w-4 h-4 text-sand-light hidden dark:block"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      </span>
    </button>
  );
}
