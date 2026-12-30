/* eslint-disable react-hooks/set-state-in-effect -- order code is generated post-mount for the pending-order flow */
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QrIcon } from "@/components/icons";
import { useAppStore } from "@/components/store/app-store";
import { useToast } from "@/components/feedback/toast-provider";
import { formatCurrency, type EventItem } from "@/lib/events";
import {
  confirmOrderPayment,
  createOrder,
} from "@/lib/api/orders";
import { fetchOrderTickets, type GateTicket } from "@/lib/api/checkin";
import { getEvent } from "@/lib/api/events";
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
  const router = useRouter();
  const { user } = useAppStore();
  const [step, setStep] = useState<"pay" | "stk" | "success">("pay");
  const [qty, setQty] = useState(1);
  const [provider, setProvider] = useState<string>("M-Pesa");
  const [phone, setPhone] = useState("+254 712 345 678");
  const [names, setNames] = useState<string[]>([""]);
  const [orderCode, setOrderCode] = useState("");
  const [finalCode, setFinalCode] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [passBusy, setPassBusy] = useState(false);
  const stkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const processingRef = useRef(false);

  // Math.random() can't run during prerender — mint the order code on mount
  useEffect(() => {
    setOrderCode(`#NPO-${Math.floor(1000 + Math.random() * 9000)}`);
    return () => {
      if (stkTimer.current) clearTimeout(stkTimer.current);
    };
  }, []);

  const total = event.unitPrice * qty;

  const updateQty = (delta: number) => {
    setQty((q) => {
      const next = Math.max(1, Math.min(10, q + delta));
      setNames((n) =>
        Array.from({ length: next }, (_, i) => n[i] ?? ""),
      );
      return next;
    });
  };

  const completePurchase = async () => {
    if (processingRef.current) return;
    processingRef.current = true;

    const normalizedPhone = phone.replace(/[\s-]/g, "");

    // Orders are account-bound — record the purchase server-side
    const remote = await getEvent(event.id);
    if (remote) {
      try {
        const remoteTier =
          remote.tiers.find((t) => t.name === tierName) ?? remote.tiers[0];
        // Order is created pending, then settled — mirroring the real
        // STK flow where the provider callback confirms payment.
        const pending = await createOrder({
          event_id: event.id,
          tier_id: Number(remoteTier.id),
          quantity: qty,
          provider: provider === "M-Pesa" ? "mpesa" : "airtel_money",
          phone: normalizedPhone || "+254700000000",
          // All-or-nothing: send names only when every ticket is named.
          ...(names.every((n) => n.trim() !== "")
            ? { attendee_names: names.map((n) => n.trim()) }
            : {}),
        });
        const settled = await confirmOrderPayment(pending.id, "success");
        if (settled.status !== "paid") {
          throw new Error("Payment was not confirmed");
        }
        setFinalCode(settled.order_code);
        setOrderId(settled.id);
      } catch (err) {
        processingRef.current = false;
        showToast(
          err instanceof Error ? err.message : "Payment couldn't be recorded",
        );
        setStep("pay");
        return;
      }
    } else {
      setFinalCode(orderCode);
    }

    setStep("success");
  };

  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const handleDownloadPass = async () => {
    if (orderId === null) {
      showToast("Pass is waiting under Tickets in your account");
      return;
    }
    if (passBusy) return;
    setPassBusy(true);
    try {
      const tickets: GateTicket[] = await fetchOrderTickets(event.id, orderId);
      const cards = tickets
        .map(
          (t) => `
        <div class="pass">
          <div class="qr"><img src="${t.qr}" alt="ticket QR" /></div>
          <div class="info">
            <div class="name">${esc(t.attendee_name ?? "Guest")}</div>
            <div class="code">${esc(t.ticket_code)}</div>
            <div class="meta">${esc(t.session ?? event.date)}${tierName ? ` • ${esc(tierName)}` : ""}</div>
          </div>
        </div>`,
        )
        .join("");
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>Nipo pass — ${esc(finalCode)}</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f4f1ea;margin:0;padding:24px}
  h1{font-size:20px;margin:0 0 4px}.sub{color:#666;font-size:13px;margin-bottom:20px}
  .pass{display:flex;gap:16px;align-items:center;background:#0f2e33;color:#f5efe2;border-radius:16px;padding:20px;margin-bottom:14px;max-width:520px}
  .qr img{width:96px;height:96px;background:#fff;border-radius:8px;padding:6px}
  .name{font-size:18px;font-weight:700}.code{font-family:monospace;font-size:14px;color:#e8c66a;margin:2px 0}
  .meta{font-size:12px;color:#cfd8d3}
  @media print{body{background:#fff}.pass{break-inside:avoid}}
</style></head><body>
<h1>${esc(event.title)}</h1>
<div class="sub">${esc(event.date)} • ${esc(event.neighborhood)} • Order ${esc(finalCode)}</div>
${cards}
<p class="sub">Show this pass at the gate — each ticket admits one person.</p>
<script>window.onload=()=>window.print()</script>
</body></html>`;
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nipo-pass-${finalCode}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Pass downloaded — open it to print");
    } catch {
      showToast("Couldn't build the pass — find it under Tickets");
    } finally {
      setPassBusy(false);
    }
  };

  const handlePay = () => {
    // Orders are account-bound — guests must sign in first
    if (!user) {
      const next = typeof window !== "undefined" ? window.location.pathname : "/";
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    setStep("stk");
    // Simulate the carrier STK push round-trip
    stkTimer.current = setTimeout(() => {
      void completePurchase();
    }, 3200);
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
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-auto border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-3 font-mono text-sm text-basalt dark:text-sand focus-visible:ring-0 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold focus:border-teal-ocean dark:focus:border-brass-gold"
            />
          </div>

          {/* Attendee names — one per ticket (optional) */}
          <div className="mb-6">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5">
              Attendee names {qty > 1 ? `(one per ticket, optional)` : "(optional)"}
            </span>
            <div className="space-y-2">
              {names.map((n, i) => (
                <Input
                  key={i}
                  value={n}
                  onChange={(e) =>
                    setNames((arr) =>
                      arr.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                  placeholder={`Attendee ${i + 1} full name`}
                  className="h-auto border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-2.5 font-mono text-sm text-basalt dark:text-sand focus-visible:ring-0 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold"
                />
              ))}
            </div>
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
      ) : step === "stk" ? (
        /* Step 2: STK Push Simulation */
        <div className="p-6 text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <span className="absolute inset-0 rounded-full bg-teal-ocean/15 dark:bg-teal-ocean/30 animate-ping" />
            <span className="relative flex items-center justify-center w-16 h-16 rounded-full bg-teal-ocean/15 dark:bg-teal-ocean/30 text-teal-ocean dark:text-brass-gold">
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
            </span>
          </div>
          <h4 className="font-display font-extrabold text-xl text-basalt dark:text-sand">
            Check your phone
          </h4>
          <p className="text-sm text-basalt/70 dark:text-sand/70 mt-2 leading-relaxed">
            We sent an STK push to{" "}
            <span className="font-mono font-bold text-basalt dark:text-brass-gold">
              {phone}
            </span>{" "}
            via {provider}. Enter your PIN to authorize the payment of{" "}
            <span className="font-mono font-bold text-basalt dark:text-brass-gold">
              {formatCurrency(event.currency, total)}
            </span>
            .
          </p>
          <div className="mt-5 flex items-center justify-center gap-2 text-xs font-mono text-basalt/50 dark:text-sand/50">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-ocean dark:bg-brass-gold animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-teal-ocean dark:bg-brass-gold animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-teal-ocean dark:bg-brass-gold animate-bounce [animation-delay:300ms]" />
            <span className="ml-2">Waiting for confirmation…</span>
          </div>
          <Button
            variant="provider"
            size="provider"
            className="w-full mt-6 rounded-xl"
            onClick={() => {
              if (stkTimer.current) clearTimeout(stkTimer.current);
              void completePurchase();
            }}
          >
            I&apos;ve entered my PIN
          </Button>
          <button
            type="button"
            onClick={() => {
              if (stkTimer.current) clearTimeout(stkTimer.current);
              setStep("pay");
            }}
            className="mt-3 text-xs font-mono text-basalt/50 dark:text-sand/50 hover:text-coral-sunset dark:hover:text-coral-sunset transition-colors"
          >
            Cancel payment
          </button>
        </div>
      ) : (
        /* Step 3: Digital QR Pass Success State */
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
                <p className="font-mono font-bold text-base">
                  {finalCode || orderCode}
                </p>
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
              disabled={passBusy}
              onClick={() => void handleDownloadPass()}
            >
              {passBusy ? "Preparing…" : "Download Pass"}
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
