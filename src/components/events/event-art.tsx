import type { ReactNode } from "react";
import type { EventItem } from "@/lib/events";
import { cn } from "@/lib/utils";

type ThemeKey = EventItem["theme"];

const PALETTES: Record<
  ThemeKey,
  { bg: string; deep: string; light: string; accent: string; ink: string }
> = {
  "pattern-coral": {
    bg: "#e85d44",
    deep: "#cc462e",
    light: "#f4ebe0",
    accent: "#0a686e",
    ink: "#161b22",
  },
  "pattern-teal": {
    bg: "#0a686e",
    deep: "#074d52",
    light: "#f4ebe0",
    accent: "#e85d44",
    ink: "#161b22",
  },
  "pattern-brass": {
    bg: "#d49b35",
    deep: "#a97c22",
    light: "#f4ebe0",
    accent: "#e85d44",
    ink: "#161b22",
  },
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Palette = (typeof PALETTES)[ThemeKey];

function pick(rand: () => number, colors: string[], opacity: number) {
  return { fill: colors[Math.floor(rand() * colors.length)], opacity };
}

/** Deterministic generative poster — 4 layout archetypes keyed by event id. */
function buildElements(
  variant: number,
  rand: () => number,
  p: Palette,
): ReactNode[] {
  const els: ReactNode[] = [];
  const colors = [p.light, p.accent, p.ink, p.deep];
  let key = 0;
  const k = () => `e${key++}`;

  if (variant === 0) {
    // "Sunrise" — big sun disc, horizon arcs, scattered dots
    const cx = 560 + rand() * 160;
    const cy = 60 + rand() * 60;
    const r = 110 + rand() * 70;
    els.push(
      <circle key={k()} cx={cx} cy={cy} r={r} fill={p.light} opacity={0.92} />,
      <circle key={k()} cx={cx} cy={cy} r={r * 0.62} fill={p.accent} opacity={0.85} />,
    );
    for (let i = 0; i < 5; i++) {
      const y = 300 + i * 26 + rand() * 10;
      els.push(
        <path
          key={k()}
          d={`M-20 ${y} Q 200 ${y - 60 - rand() * 40} 420 ${y} T 840 ${y - 20}`}
          fill="none"
          stroke={i % 2 ? p.light : p.ink}
          strokeWidth={3 + rand() * 3}
          strokeLinecap="round"
          opacity={0.25 + rand() * 0.3}
        />,
      );
    }
    for (let i = 0; i < 14; i++) {
      const c = pick(rand, colors, 0.2 + rand() * 0.5);
      els.push(
        <circle
          key={k()}
          cx={rand() * 800}
          cy={rand() * 400}
          r={2 + rand() * 5}
          fill={c.fill}
          opacity={c.opacity}
        />,
      );
    }
  } else if (variant === 1) {
    // "Diamonds" — rotated square lattice + orbiting circles
    const step = 84 + rand() * 20;
    const size = step * 0.62;
    for (let row = -1; row < 6; row++) {
      for (let col = -1; col < 11; col++) {
        const x = col * step + (row % 2 ? step / 2 : 0) + rand() * 8;
        const y = row * step * 0.9 + rand() * 8;
        const c = pick(rand, colors, 0.1 + rand() * 0.35);
        els.push(
          <rect
            key={k()}
            x={x}
            y={y}
            width={size}
            height={size}
            rx={size * 0.18}
            fill={c.fill}
            opacity={c.opacity}
            transform={`rotate(45 ${x + size / 2} ${y + size / 2})`}
          />,
        );
      }
    }
    for (let i = 0; i < 4; i++) {
      const c = pick(rand, colors, 0.5 + rand() * 0.4);
      els.push(
        <circle
          key={k()}
          cx={rand() * 800}
          cy={rand() * 400}
          r={18 + rand() * 46}
          fill="none"
          stroke={c.fill}
          strokeWidth={4 + rand() * 5}
          opacity={c.opacity}
        />,
      );
    }
  } else if (variant === 2) {
    // "Terraces" — stepped blocks rising left, tall bars right
    let y = 400;
    let x = -20;
    while (y > 40) {
      const h = 50 + rand() * 90;
      const w = 70 + rand() * 110;
      y -= h;
      const c = pick(rand, [p.light, p.accent, p.deep, p.ink], 0.16 + rand() * 0.4);
      els.push(
        <rect
          key={k()}
          x={x}
          y={y}
          width={w}
          height={h + 4}
          fill={c.fill}
          opacity={c.opacity}
        />,
      );
      x += w * 0.55;
    }
    for (let i = 0; i < 6; i++) {
      const bx = 520 + i * 52 + rand() * 14;
      const bh = 120 + rand() * 240;
      const c = pick(rand, colors, 0.15 + rand() * 0.4);
      els.push(
        <rect
          key={k()}
          x={bx}
          y={400 - bh}
          width={16 + rand() * 22}
          height={bh}
          rx={8}
          fill={c.fill}
          opacity={c.opacity}
        />,
      );
    }
    els.push(
      <circle
        key={k()}
        cx={180 + rand() * 120}
        cy={70 + rand() * 50}
        r={54 + rand() * 30}
        fill={p.light}
        opacity={0.9}
      />,
    );
  } else {
    // "Kente" — woven stripe bands with diamond inlays
    const bandH = 56;
    for (let i = 0; i < 8; i++) {
      const y = i * bandH - 20;
      const c = pick(rand, [p.light, p.accent, p.ink, p.deep], 0.14 + rand() * 0.4);
      els.push(
        <rect
          key={k()}
          x={-30}
          y={y}
          width={860}
          height={bandH * (0.4 + rand() * 0.6)}
          fill={c.fill}
          opacity={c.opacity}
        />,
      );
    }
    for (let i = 0; i < 10; i++) {
      const x = rand() * 760 + 20;
      const y = rand() * 340 + 30;
      const s = 14 + rand() * 26;
      const c = pick(rand, colors, 0.45 + rand() * 0.45);
      els.push(
        <path
          key={k()}
          d={`M${x} ${y - s} L${x + s} ${y} L${x} ${y + s} L${x - s} ${y} Z`}
          fill={c.fill}
          opacity={c.opacity}
        />,
      );
    }
    els.push(
      <circle
        key={k()}
        cx={640 + rand() * 100}
        cy={80 + rand() * 60}
        r={70 + rand() * 40}
        fill="none"
        stroke={p.light}
        strokeWidth={10}
        opacity={0.5}
      />,
    );
  }

  return els;
}

export function EventArt({
  event,
  className,
}: {
  event: Pick<EventItem, "id" | "theme">;
  className?: string;
}) {
  const palette = PALETTES[event.theme];
  const rand = mulberry32(event.id * 7919 + 104729);
  const elements = buildElements(event.id % 4, rand, palette);

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundColor: palette.bg }}
      aria-hidden
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 800 400"
        preserveAspectRatio="xMidYMid slice"
      >
        {elements}
      </svg>
      {/* Edge vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(22,27,34,0.28) 100%)",
        }}
      />
    </div>
  );
}
