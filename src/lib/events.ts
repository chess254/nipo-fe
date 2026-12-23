export type EventItem = {
  id: number;
  title: string;
  city: string;
  neighborhood: string;
  date: string;
  currency: string;
  unitPrice: number;
  verified: boolean;
  theme: "pattern-coral" | "pattern-teal" | "pattern-brass";
  tag: string;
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

export const events: EventItem[] = [
  {
    id: 1,
    title: "Amapiano Sundowner",
    city: "Nairobi",
    neighborhood: "Westlands",
    date: "Sat, 18 Jul • 4:00 PM",
    currency: "KES",
    unitPrice: 2500,
    verified: true,
    theme: "pattern-coral",
    tag: "Selling Fast",
  },
  {
    id: 2,
    title: "Kololo Rooftop Jazz",
    city: "Kampala",
    neighborhood: "Kololo",
    date: "Fri, 24 Jul • 7:00 PM",
    currency: "UGX",
    unitPrice: 50000,
    verified: true,
    theme: "pattern-teal",
    tag: "Live Band",
  },
  {
    id: 3,
    title: "Kigali Tech & Design Mixer",
    city: "Kigali",
    neighborhood: "Kisementi",
    date: "Thu, 30 Jul • 5:30 PM",
    currency: "RWF",
    unitPrice: 15000,
    verified: true,
    theme: "pattern-brass",
    tag: "VIP Lounge",
  },
  {
    id: 4,
    title: "Diani Afro-House Weekend",
    city: "Mombasa",
    neighborhood: "Diani Beach",
    date: "Fri, 07 Aug • 6:00 PM",
    currency: "KES",
    unitPrice: 3000,
    verified: true,
    theme: "pattern-coral",
    tag: "2-Day Pass",
  },
  {
    id: 5,
    title: "Masaki Coastal Vibes",
    city: "Dar es Salaam",
    neighborhood: "Masaki",
    date: "Sun, 02 Aug • 3:00 PM",
    currency: "TZS",
    unitPrice: 35000,
    verified: true,
    theme: "pattern-teal",
    tag: "Sunset",
  },
  {
    id: 6,
    title: "Kilimani Acoustic Nights",
    city: "Nairobi",
    neighborhood: "Kilimani",
    date: "Sat, 15 Aug • 7:30 PM",
    currency: "KES",
    unitPrice: 1500,
    verified: false,
    theme: "pattern-teal",
    tag: "Early Bird",
  },
];

export function formatCurrency(currency: string, amount: number): string {
  return `${currency} ${amount.toLocaleString()}`;
}
