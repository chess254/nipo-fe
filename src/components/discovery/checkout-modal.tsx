"use client";

import { useEffect, useState } from "react";
import { QrIcon } from "@/components/icons";
import { useAppStore } from "@/components/store/app-store";
import { useToast } from "@/components/feedback/toast-provider";
import { formatCurrency, type EventItem } from "@/lib/events";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const PROVIDERS = [
  { id: "M-Pesa", dot: "bg-green-600" },
  { id: "Airtel Money", dot: "bg-red-600" },
] as const;

type CheckoutModalProps = {
  event: EventItem | null;
  tierName?: string;
  onClose: () => void;
};

export function CheckoutModal({ event, tierName, onClose }: CheckoutModalProps) {
  return (
    <Dialog
      open={event !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {event && (
        <CheckoutModalContent
          key={`${event.id}-${tierName ?? ""}`}
          event={event}
          tierName={tierName}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

function CheckoutModalContent({
  event,
  tierName,
  onClose,
}: {
  event: EventItem;
  tierName?: string;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const { addTickets } = useAppStore();
  const [step, setStep] = useState<"pay" | "success">("pay");
  const [qty, setQty] = useState(1);
  const [provider, setProvider] = useState<string>("M-Pesa");
  const [orderCode, setOrderCode] = useState("");

  // Math.random() can't run during prerender — mint the order code on mount
  useEffect(() => {
    setOrderCode(`#NPO-${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  const total = event.unitPrice * qty;

  const updateQty = (delta: number) => {
    setQty((q) => Math.max(1, Math.min(10, q + delta)));
  };

  const handlePay = () => {
    addTickets([
      {
        orderCode,
        eventId: event.id,
        title: event.title,
        city: event.city,
        neighborhood: event.neighborhood,
        date: event.date,
        currency: event.currency,
        total,
        qty,
        tierName: tierName ?? "General Admission",
        theme: event.theme,
      },
    ]);
    setStep("success");
  };

  return (
    <DialogContent
      showCloseButton={false}
      overlayClassName="bg-basalt/75 supports-backdrop-filter:backdrop-blur-sm"
      className="block gap-0 rounded-2xl border border-basalt/15 dark:border-sand/20 bg-sand-light dark:bg-basalt-surface p-0 text-base text-basalt dark:text-sand shadow-2xl ring-0 sm:max-w-md"
    >
      {/* Modal Header */}
      <div className="bg-basalt dark:bg-black/40 text-sand-light px-6 py-4 flex items-center justify-between border-b border-transparent dark:border-sand/10">
        <span className="font-mono text-xs uppercase tracking-wider text-brass-gold font-bold">
          Instant Checkout
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="text-sand/70 hover:text-sand-light transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {step === "pay" ? (
        /* Step 1: Payment Selection */
        <div className="p-6">
          <div className="mb-5">
            <Badge
              variant="mono"
              className="bg-teal-ocean/10 dark:bg-teal-ocean/30 text-teal-ocean dark:text-sand-light font-bold mb-1"
            >
              {event.city} • {event.neighborhood}
              {tierName ? ` • ${tierName}` : ""}
            </Badge>
            <h3 className="font-display font-extrabold text-xl text-basalt dark:text-sand">
              {event.title}
            </h3>
            <p className="text-xs text-basalt/65 dark:text-sand/65 mt-0.5 font-mono">
              {event.date}
            </p>
          </div>

          {/* Quantity & Total */}
          <div className="bg-sand/60 dark:bg-basalt/70 p-4 rounded-xl border border-basalt/10 dark:border-sand/15 flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-mono uppercase text-basalt/60 dark:text-sand/60 block">
                Quantity
              </span>
              <div className="flex items-center gap-3 mt-1">
                <Button
                  variant="stepper"
                  size="icon"
                  className="size-7"
                  onClick={() => updateQty(-1)}
                  aria-label="Decrease quantity"
                >
                  -
                </Button>
                <span className="font-mono font-bold text-base text-basalt dark:text-sand w-4 text-center">
                  {qty}
                </span>
                <Button
                  variant="stepper"
                  size="icon"
                  className="size-7"
                  onClick={() => updateQty(1)}
                  aria-label="Increase quantity"
                >
                  +
                </Button>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono uppercase text-basalt/60 dark:text-sand/60 block">
                Total
              </span>
              <span className="font-mono font-bold text-lg text-basalt dark:text-brass-gold">
                {formatCurrency(event.currency, total)}
              </span>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block">
              Select Mobile Money
            </span>
            <div className="grid grid-cols-2 gap-3">
              {PROVIDERS.map((p) => (
                <Button
                  key={p.id}
                  variant={provider === p.id ? "provider-active" : "provider"}
                  size="provider"
                  onClick={() => setProvider(p.id)}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${p.dot}`} />
                  {p.id}
                </Button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label
              htmlFor="checkout-phone"
              className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5"
            >
              Phone Number (STK Push)
            </label>
            <Input
              id="checkout-phone"
              type="tel"
              defaultValue="+254 712 345 678"
              className="h-auto border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-3 font-mono text-sm text-basalt dark:text-sand focus-visible:ring-0 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold focus:border-teal-ocean dark:focus:border-brass-gold"
            />
          </div>

          <Button
            variant="coral"
            size="modal-pay"
            className="w-full rounded-xl shadow-md"
            onClick={handlePay}
          >
            Pay Now via {provider}
          </Button>
        </div>
      ) : (
        /* Step 2: Digital QR Pass Success State */
        <div className="p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-teal-ocean/15 dark:bg-teal-ocean/30 text-teal-ocean dark:text-brass-gold mx-auto flex items-center justify-center mb-3">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h4 className="font-display font-extrabold text-xl text-basalt dark:text-sand">
            You&apos;re in the room!
          </h4>
          <p className="text-xs text-basalt/70 dark:text-sand/70 mt-1 mb-5">
            Your offline-ready pass is saved below.
          </p>

          {/* Generated Pass Preview */}
          <div className="bg-teal-ocean text-sand-light p-5 rounded-2xl text-left relative overflow-hidden shadow-lg mb-5 border border-sand/15">
            <div className="flex justify-between items-start mb-4">
              <div>
                <Badge
                  variant="mono"
                  className="bg-basalt/25"
                >
                  {qty}× Verified Pass{qty > 1 ? "es" : ""}
                </Badge>
                <h5 className="font-display font-bold text-lg mt-1">
                  {event.title}
                </h5>
              </div>
              <Badge
                variant="mono"
                className="bg-brass-gold text-basalt font-bold"
              >
                PAID
              </Badge>
            </div>
            <div className="bg-sand-light p-3 rounded-xl flex items-center gap-4 text-basalt">
              <QrIcon className="w-16 h-16 shrink-0" />
              <div>
                <p className="font-mono text-[10px] uppercase text-basalt/60">
                  Order Code
                </p>
                <p className="font-mono font-bold text-base">{orderCode}</p>
                <p className="text-[11px] font-medium mt-0.5">
                  {event.date} • {event.neighborhood}
                  {tierName ? ` • ${tierName}` : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="brass"
              size="modal-action"
              onClick={() => showToast("Pass saved to your device!")}
            >
              Download Pass
            </Button>
            <Button
              variant="basalt"
              size="modal-action"
              onClick={onClose}
            >
              Done
            </Button>
          </div>
        </div>
      )}
    </DialogContent>
  );
}
