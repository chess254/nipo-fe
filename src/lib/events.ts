export type EventSession = {
  id: number;
  starts_at: string | null;
  date: string | null;
  time: string | null;
  label: string | null;
  sort_order: number;
};

export type TicketTier = {
  /** String slug for catalog/local events, numeric id for API events */
  id: string | number;
  name: string;
  price: number;
  perks: string[];
  /** API fields — null capacity = unlimited, null session = all days */
  capacity?: number | null;
  session_id?: number | null;
  /** Remaining tickets (paid + active pending deducted); null = unlimited */
  available?: number | null;
};

export type EventItem = {
  id: number;
  /** Present on API events — the host's user id */
  host_id?: number | null;
  /** ISO timestamp from the API (used for edit prefill) */
  starts_at?: string | null;
  /** Host profile, included by the event detail endpoint */
  host?: {
    name: string;
    venue_name: string | null;
    bio: string | null;
  } | null;
  /** Sales aggregates — only present on the host's "my events" payload */
  tickets_sold?: number;
  paid_revenue?: number;
  /** Event-wide ticket ceiling (null = unlimited) */
  capacity?: number | null;
  /** Per-day sessions for multi-day events */
  sessions?: EventSession[];
  title: string;
  city: string;
  neighborhood: string;
  genre: string;
  date: string;
  currency: string;
  unitPrice: number;
  verified: boolean;
  theme: "pattern-coral" | "pattern-teal" | "pattern-brass";
  tag: string;
  description: string;
  venue: string;
  address: string;
  doorsOpen: string;
  ageLimit: string;
  lineup: string[];
  tiers: TicketTier[];
};

export const CITIES = [
  "All",
  "Nairobi",
  "Kampala",
  "Kigali",
  "Mombasa",
  "Dar es Salaam",
] as const;

export type City = (typeof CITIES)[number];

export const GENRES = [
  "Music",
  "Nightlife",
  "Tech",
  "Festivals",
  "Culture",
  "Food & Drink",
  "Sports",
] as const;

export type Genre = (typeof GENRES)[number];

export const events: EventItem[] = [
  {
    id: 1,
    title: "Amapiano Sundowner",
    city: "Nairobi",
    neighborhood: "Westlands",
    genre: "Music",
    date: "Sat, 18 Jul • 4:00 PM",
    currency: "KES",
    unitPrice: 2500,
    verified: true,
    theme: "pattern-coral",
    tag: "Selling Fast",
    description:
      "Golden-hour amapiano on a private Westlands rooftop. Log drum on the main stage, a silent disco deck upstairs, and the city's best sundowners as the sun drops behind the skyline. Dance floor opens at 5 PM — stay for the after-hours set.",
    venue: "The Sundowner Deck",
    address: "Westlands, Nairobi — entrance via Woodvale Grove",
    doorsOpen: "4:00 PM",
    ageLimit: "18+ after 9 PM",
    lineup: [
      "DJ Kahu (Warm-up Set)",
      "Mpfum manifesto Live",
      "DJ Maphorisa B2B",
      "Silent Disco All Night",
    ],
    tiers: [
      {
        id: "early-bird",
        name: "Early Bird",
        price: 2500,
        perks: ["Rooftop access", "Welcome drink", "Digital pass"],
      },
      {
        id: "general",
        name: "General Admission",
        price: 3500,
        perks: ["Rooftop access", "2 welcome drinks", "Priority entry"],
      },
      {
        id: "vip",
        name: "VIP Sundowner",
        price: 8000,
        perks: [
          "VIP mezzanine deck",
          "Open bar till 8 PM",
          "Dedicated host",
          "Commemorative cup",
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Kololo Rooftop Jazz",
    city: "Kampala",
    neighborhood: "Kololo",
    genre: "Music",
    date: "Fri, 24 Jul • 7:00 PM",
    currency: "UGX",
    unitPrice: 50000,
    verified: true,
    theme: "pattern-teal",
    tag: "Live Band",
    description:
      "An intimate live jazz session above Kololo's treeline. A five-piece band plays soul, Afro-jazz and rare grooves while city lights flicker below. Seats are limited to 120 — book early.",
    venue: "Kololo Heights Rooftop",
    address: "Kololo Hill, Kampala — look for the brass door",
    doorsOpen: "6:30 PM",
    ageLimit: "All ages until 9 PM",
    lineup: [
      "The Kampala Jazz Collective",
      "Sarah Nampiwo (vocals)",
      "DJ Brian opening set",
    ],
    tiers: [
      {
        id: "general",
        name: "General Admission",
        price: 50000,
        perks: ["Rooftop seating", "Welcome drink", "Digital pass"],
      },
      {
        id: "front-row",
        name: "Front Row",
        price: 90000,
        perks: [
          "Reserved front-row table",
          "Bottle of prosecco",
          "Meet & greet",
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Kigali Tech & Design Mixer",
    city: "Kigali",
    neighborhood: "Kisementi",
    genre: "Tech",
    date: "Thu, 30 Jul • 5:30 PM",
    currency: "RWF",
    unitPrice: 15000,
    verified: true,
    theme: "pattern-brass",
    tag: "VIP Lounge",
    description:
      "Kigali's sharpest evening for builders, designers and founders. Lightning talks over drinks, a demo wall, and curated intros that actually go somewhere. Dress code: smart casual.",
    venue: "Kisementi Innovation Hub",
    address: "KG 7 Ave, Kimenti — third floor, orange door",
    doorsOpen: "5:30 PM",
    ageLimit: "21+",
    lineup: [
      "3 lightning talks (15 min each)",
      "Live demo wall",
      "Founders speed-intro round",
      "DJ set by Niyo",
    ],
    tiers: [
      {
        id: "general",
        name: "General Admission",
        price: 15000,
        perks: ["Mixer access", "2 drinks", "Name badge"],
      },
      {
        id: "vip-lounge",
        name: "VIP Lounge",
        price: 40000,
        perks: [
          "Lounge zone access",
          "Open bar till 10 PM",
          "Speaker dinner invite",
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Diani Afro-House Weekend",
    city: "Mombasa",
    neighborhood: "Diani Beach",
    genre: "Festivals",
    date: "Fri, 07 Aug • 6:00 PM",
    currency: "KES",
    unitPrice: 3000,
    verified: true,
    theme: "pattern-coral",
    tag: "2-Day Pass",
    description:
      "Two days of afro-house on Diani's white sand. Sunset set Friday, full production Saturday with international headliners, and a beach cleanup brunch Sunday morning. Camping packages available on request.",
    venue: "Diani Sands Amphitheatre",
    address: "Diani Beach Road, Ukunda — beach entrance 4",
    doorsOpen: "5:30 PM",
    ageLimit: "18+",
    lineup: [
      "Fri: Sunset selectors & local heat",
      "Sat: 3 international headliners",
      "Sun: Acoustic recovery session",
    ],
    tiers: [
      {
        id: "day-pass",
        name: "Single Day",
        price: 3000,
        perks: ["One-day beach access", "Re-entry wristband"],
      },
      {
        id: "weekend",
        name: "Weekend Pass",
        price: 7000,
        perks: [
          "Both days access",
          "VIP viewing deck",
          "Free water station",
        ],
      },
      {
        id: "glamping",
        name: "Glamping Add-on",
        price: 15000,
        perks: ["Weekend Pass", "Beachfront tent", "Breakfast both days"],
      },
    ],
  },
  {
    id: 5,
    title: "Masaki Coastal Vibes",
    city: "Dar es Salaam",
    neighborhood: "Masaki",
    genre: "Music",
    date: "Sun, 02 Aug • 3:00 PM",
    currency: "TZS",
    unitPrice: 35000,
    verified: true,
    theme: "pattern-teal",
    tag: "Sunset",
    description:
      "A barefoot Sunday session on Masaki's coast. Bongo flava meets deep house as the sun sinks into the Indian Ocean. Families welcome until 6 PM — after that it's strictly 18+.",
    venue: "The Coast House Lawn",
    address: "Masaki Peninsula, Dar es Salaam — gate code sent on pass",
    doorsOpen: "3:00 PM",
    ageLimit: "All ages till 6 PM",
    lineup: [
      "The Bahari Sound System",
      "Zawadi Flava Collective",
      "Acoustic sunset closer",
    ],
    tiers: [
      {
        id: "general",
        name: "Lawn Pass",
        price: 35000,
        perks: ["Beach lawn access", "Welcome drink"],
      },
      {
        id: "shade",
        name: "Shade Tent",
        price: 60000,
        perks: ["Reserved shade tent", "2 drinks", "Parking pass"],
      },
    ],
  },
  {
    id: 6,
    title: "Kilimani Acoustic Nights",
    city: "Nairobi",
    neighborhood: "Kilimani",
    genre: "Music",
    date: "Sat, 15 Aug • 7:30 PM",
    currency: "KES",
    unitPrice: 1500,
    verified: false,
    theme: "pattern-teal",
    tag: "Early Bird",
    description:
      "Stripped-back acoustic sessions in a Kilimani courtyard. Singer-songwriters, one mic, zero production — the kind of night where the songs do the talking. Early bird pricing ends Friday.",
    venue: "Kilimani Courtyard",
    address: "Kilimani Road, Nairobi — ring the green gate",
    doorsOpen: "7:00 PM",
    ageLimit: "All ages",
    lineup: ["Nia Wanjiru", "The Low End Trio", "Open mic final slot"],
    tiers: [
      {
        id: "early-bird",
        name: "Early Bird",
        price: 1500,
        perks: ["Courtyard access", "Digital pass"],
      },
      {
        id: "general",
        name: "General Admission",
        price: 2500,
        perks: ["Courtyard access", "Drink token"],
      },
    ],
  },
];

export function getEventById(id: number): EventItem | undefined {
  return events.find((ev) => ev.id === id);
}

export function formatCurrency(currency: string, amount: number): string {
  return `${currency} ${amount.toLocaleString()}`;
}
