"use client";

import { useState } from "react";
import { QrIcon } from "@/components/icons";
import { useToast } from "@/components/feedback/toast-provider";
import { formatCurrency, type EventItem } from "@/lib/events";

const PROVIDERS = [
  { id: "M-Pesa", dot: "bg-green-600" },
  { id: "Airtel Money", dot: "bg-red-600" },
] as const;

type CheckoutModalProps = {
  event: EventItem;
  onClose: () => void;
};

export function CheckoutModal({ event, onClose }: CheckoutModalProps) {
  const { showToast } = useToast();
  const [step, setStep] = useState<"pay" | "success">("pay");
  const [qty, setQty] = useState(1);
  const [provider, setProvider] = useState<string>("M-Pesa");
  const [orderCode] = useState(
    () => `#NPO-${Math.floor(1000 + Math.random() * 9000)}`,
  );

  const total = event.unitPrice * qty;

  const updateQty = (delta: number) => {
    setQty((q) => Math.max(1, Math.min(10, q + delta)));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-basalt/75 backdrop-blur-sm">
      <div className="bg-sand-light dark:bg-basalt-surface w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-basalt/15 dark:border-sand/20 relative transition-colors duration-300">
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
              <span className="inline-block text-[10px] font-mono uppercase tracking-wider bg-teal-ocean/10 dark:bg-teal-ocean/30 text-teal-ocean dark:text-sand-light font-bold px-2 py-0.5 rounded mb-1">
                {event.city} • {event.neighborhood}
              </span>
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
                  <button
                    type="button"
                    onClick={() => updateQty(-1)}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 rounded-full bg-sand-light dark:bg-basalt-surface border border-basalt/20 dark:border-sand/20 font-bold text-basalt dark:text-sand flex items-center justify-center hover:border-coral-sunset"
                  >
                    -
                  </button>
                  <span className="font-mono font-bold text-base text-basalt dark:text-sand w-4 text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(1)}
                    aria-label="Increase quantity"
                    className="w-7 h-7 rounded-full bg-sand-light dark:bg-basalt-surface border border-basalt/20 dark:border-sand/20 font-bold text-basalt dark:text-sand flex items-center justify-center hover:border-coral-sunset"
                  >
                    +
                  </button>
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
                {PROVIDERS.map((p) => {
                  const selected = provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProvider(p.id)}
                      className={`font-semibold py-2.5 px-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all ${
                        selected
                          ? "border-2 border-teal-ocean bg-teal-ocean/10 dark:bg-teal-ocean/25 text-basalt dark:text-sand-light"
                          : "border border-basalt/15 dark:border-sand/20 bg-white/50 dark:bg-basalt/50 text-basalt/80 dark:text-sand/80"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${p.dot}`} />
                      {p.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="checkout-phone"
                className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5"
              >
                Phone Number (STK Push)
              </label>
              <input
                id="checkout-phone"
                type="tel"
                defaultValue="+254 712 345 678"
                className="w-full bg-white/70 dark:bg-basalt/80 border border-basalt/15 dark:border-sand/20 rounded-xl px-4 py-3 font-mono text-sm text-basalt dark:text-sand focus:outline-none focus:border-teal-ocean dark:focus:border-brass-gold"
              />
            </div>

            <button
              type="button"
              onClick={() => setStep("success")}
              className="w-full bg-coral-sunset hover:bg-coral-dark text-sand-light font-display font-bold py-3.5 rounded-xl transition-all shadow-md active:scale-95"
            >
              Pay Now via {provider}
            </button>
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
                  <span className="font-mono text-[10px] uppercase tracking-wider bg-basalt/25 px-2 py-0.5 rounded">
                    {qty}× Verified Pass{qty > 1 ? "es" : ""}
                  </span>
                  <h5 className="font-display font-bold text-lg mt-1">
                    {event.title}
                  </h5>
                </div>
                <span className="bg-brass-gold text-basalt font-mono font-bold text-[10px] px-2 py-0.5 rounded">
                  PAID
                </span>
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
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => showToast("Pass saved to your device!")}
                className="bg-brass-gold hover:bg-brass-light text-basalt font-display font-bold py-3 rounded-xl text-sm transition-colors"
              >
                Download Pass
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-basalt dark:bg-basalt-light text-sand-light font-display font-bold py-3 rounded-xl text-sm hover:opacity-90 transition-opacity"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
