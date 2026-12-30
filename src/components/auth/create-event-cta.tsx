"use client";

import Link from "next/link";
import { useAppStore } from "@/components/store/app-store";
import { Button } from "@/components/ui/button";

export function CreateEventCta() {
  const { hydrated, user } = useAppStore();

  // Guests see it (sign-up funnel); logged-in attendees don't
  if (hydrated && user && user.role !== "host") return null;

  return (
    <Button
      variant="coral"
      size="pill-sm"
      className="hidden sm:inline-flex hover:shadow-md"
      nativeButton={false}
      render={<Link href="/create-event" />}
    >
      Create Event
    </Button>
  );
}
