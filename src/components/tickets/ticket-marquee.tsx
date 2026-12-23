import { TicketStub, type TicketVariant } from "@/components/tickets/ticket-stub";

type MarqueeTicket = {
  variant: TicketVariant;
  cityCode: string;
  category: string;
  title: string;
  tier: string;
  tierRotate?: string;
  locationDate: string;
  price: string;
  code: string;
  borderClass?: string;
};

const TICKETS: MarqueeTicket[] = [
  {
    variant: "coral",
    cityCode: "NBO • 2026",
    category: "Festival Pass",
    title: "Rift Valley Sound",
    tier: "VIP",
    tierRotate: "rotate-3",
    locationDate: "Naivasha • Sat 18 Jul",
    price: "KES 3,500",
    code: "#NPO-8841",
  },
  {
    variant: "teal",
    cityCode: "MBA • 2026",
    category: "Beach Sunset",
    title: "Swahili Groove Live",
    tier: "GATE A",
    locationDate: "Diani Beach • Fri 02 Aug",
    price: "KES 2,000",
    code: "#NPO-2190",
  },
  {
    variant: "brass",
    cityCode: "KGL • 2026",
    category: "Summit Pass",
    title: "Kigali Design Week",
    tier: "ALL-ACCESS",
    locationDate: "Kisementi • Thu 14 Aug",
    price: "RWF 25,000",
    code: "#NPO-5512",
    borderClass: "border-basalt/15",
  },
  {
    variant: "coral",
    cityCode: "KLA • 2026",
    category: "Warehouse Set",
    title: "Nyege Nights: Kampala",
    tier: "EARLY",
    tierRotate: "-rotate-2",
    locationDate: "Kololo • Sat 29 Aug",
    price: "UGX 45,000",
    code: "#NPO-7721",
  },
  {
    variant: "teal",
    cityCode: "DAR • 2026",
    category: "Rooftop Live",
    title: "Masaki Sunset Sessions",
    tier: "VIP",
    locationDate: "Masaki • Sun 06 Sep",
    price: "TZS 35,000",
    code: "#NPO-9034",
  },
];

export function TicketMarquee() {
  // Duplicate the track so the -50% translate loop is seamless
  const loop = [...TICKETS, ...TICKETS];

  return (
    <div className="mt-16 w-full overflow-hidden py-4">
      <div className="marquee-track gap-6 px-3">
        {loop.map((ticket, i) => (
          <TicketStub key={`${ticket.code}-${i}`} {...ticket} />
        ))}
      </div>
    </div>
  );
}
