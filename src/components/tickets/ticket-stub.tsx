import { QrIcon } from "@/components/icons";

export type TicketVariant = "coral" | "teal" | "brass";

const VARIANT_STYLES: Record<
  TicketVariant,
  {
    card: string;
    pattern: string;
    sideBorder: string;
    sideBg: string;
    sideText: string;
    stubText: string;
    badge: string;
    metaBorder: string;
  }
> = {
  coral: {
    card: "bg-coral-sunset text-sand-light",
    pattern: "pattern-coral border-r border-dashed border-sand-light/40",
    sideBorder: "border-l border-dashed border-sand-light/40",
    sideBg: "bg-black/15",
    sideText: "text-sand-light",
    stubText: "text-sand-light opacity-95",
    badge: "bg-basalt/25",
    metaBorder: "",
  },
  teal: {
    card: "bg-teal-ocean text-sand-light",
    pattern: "pattern-teal border-r border-dashed border-sand-light/40",
    sideBorder: "border-l border-dashed border-sand-light/40",
    sideBg: "bg-black/15",
    sideText: "text-sand-light",
    stubText: "text-sand-light opacity-95",
    badge: "bg-basalt/25",
    metaBorder: "",
  },
  brass: {
    card: "bg-brass-gold text-basalt",
    pattern: "pattern-brass border-r border-dashed border-basalt/30",
    sideBorder: "border-l border-dashed border-basalt/30",
    sideBg: "bg-basalt/5",
    sideText: "text-basalt",
    stubText: "text-basalt font-semibold",
    badge: "bg-basalt/10 font-bold",
    metaBorder: "",
  },
};

type TicketStubProps = {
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

export function TicketStub({
  variant,
  cityCode,
  category,
  title,
  tier,
  tierRotate = "",
  locationDate,
  price,
  code,
  borderClass = "border-basalt/10 dark:border-sand/15",
}: TicketStubProps) {
  const s = VARIANT_STYLES[variant];

  return (
    <div
      className={`ticket-stub w-[340px] sm:w-[390px] h-[155px] rounded-xl overflow-hidden flex shadow-md border ${borderClass} ${s.card} shrink-0`}
    >
      <div className="ticket-notch-left" />
      <div className="ticket-notch-right" />
      <div
        className={`w-16 ${s.pattern} flex items-center justify-center`}
      >
        <span className="font-mono text-[10px] font-bold tracking-widest uppercase -rotate-90 whitespace-nowrap opacity-90">
          {cityCode}
        </span>
      </div>
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div>
            <span
              className={`text-[10px] font-mono uppercase tracking-wider ${s.badge} px-2 py-0.5 rounded`}
            >
              {category}
            </span>
            <h3 className="font-display font-extrabold text-lg leading-tight mt-1">
              {title}
            </h3>
          </div>
          <span
            className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded-sm ${tierRotate} ${
              variant === "brass"
                ? "bg-basalt text-brass-gold"
                : "bg-brass-gold text-basalt"
            }`}
          >
            {tier}
          </span>
        </div>
        <div
          className={`flex items-end justify-between text-xs font-mono ${s.stubText}`}
        >
          <span>{locationDate}</span>
          <span>{price}</span>
        </div>
      </div>
      <div
        className={`w-20 ${s.sideBorder} p-2.5 flex flex-col items-center justify-center ${s.sideBg}`}
      >
        <QrIcon className={`w-12 h-12 ${s.sideText}`} />
        <span className="font-mono text-[9px] mt-1 tracking-tighter">
          {code}
        </span>
      </div>
    </div>
  );
}
