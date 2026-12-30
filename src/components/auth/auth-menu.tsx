"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/api/auth";
import { useAppStore } from "@/components/store/app-store";
import { Button } from "@/components/ui/button";

export function AuthMenu() {
  const router = useRouter();
  const { hydrated, user, setUser } = useAppStore();

  if (!hydrated) {
    return <div className="w-16 h-9 rounded-full bg-basalt/10 dark:bg-sand/10 animate-pulse" />;
  }

  if (!user) {
    return (
      <Button
        variant="provider"
        size="provider"
        className="rounded-full"
        nativeButton={false}
        render={<Link href="/login" />}
      >
        Sign in
      </Button>
    );
  }

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.refresh();
  };

  const isHost = user.role === "host";
  const isAdmin = user.role === "admin";

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/tickets"
        className="hidden sm:flex items-center gap-2 rounded-full border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 pl-1.5 pr-3 py-1.5 hover:border-teal-ocean dark:hover:border-brass-gold transition-colors"
        title={user.email}
      >
        <span className="w-6 h-6 rounded-full bg-teal-ocean text-sand-light flex items-center justify-center text-[10px] font-mono font-bold">
          {user.name
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </span>
        <span className="text-xs font-semibold text-basalt dark:text-sand max-w-28 truncate">
          {user.name.split(" ")[0]}
        </span>
        {isHost && (
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-brass-gold bg-brass-gold/15 px-1.5 py-0.5 rounded-full">
            Host
          </span>
        )}
        {isAdmin && (
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-coral-sunset bg-coral-sunset/15 px-1.5 py-0.5 rounded-full">
            Admin
          </span>
        )}
      </Link>
      {isAdmin && (
        <Link
          href="/admin"
          className="hidden sm:inline text-xs font-semibold text-coral-sunset dark:text-coral-sunset hover:underline"
        >
          Admin
        </Link>
      )}
      {isHost && (
        <Link
          href="/my-events"
          className="hidden sm:inline text-xs font-semibold text-teal-ocean dark:text-brass-gold hover:underline"
        >
          My Events
        </Link>
      )}
      <button
        type="button"
        onClick={handleLogout}
        className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/50 dark:text-sand/50 hover:text-coral-sunset dark:hover:text-coral-sunset transition-colors px-2"
      >
        Sign out
      </button>
    </div>
  );
}
