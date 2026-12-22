"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaidPlanCode } from "@/server/billing/plans";

type CheckoutOptions = {
  key: string;
  subscription_id: string;
  name: string;
  description: string;
  image: string;
  prefill: { name: string; email: string };
  notes: { plan: PaidPlanCode };
  theme: { color: string };
  handler: (response: { razorpay_payment_id: string; razorpay_subscription_id: string; razorpay_signature: string }) => void;
  modal: { ondismiss: () => void };
};

async function readApiResponse<T extends { error?: string }>(response: Response): Promise<T> {
  const body = await response.text();
  if (!body.trim()) {
    throw new Error(`The billing service returned an empty response (HTTP ${response.status}). Refresh and try again.`);
  }

  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(`The billing service returned an invalid response (HTTP ${response.status}). Refresh and try again.`);
  }
}

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => {
      open: () => void;
      on: (event: "payment.failed", handler: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    const existing = document.getElementById("razorpay-checkout-script") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => { script.remove(); resolve(false); };
    document.body.appendChild(script);
  });
}

export function SubscriptionCheckout({ plan, name, email, amountRupees, businessLimit, selected = false }: { plan: PaidPlanCode; name: string; email: string; amountRupees: number; businessLimit: number; selected?: boolean }) {
  const router = useRouter();
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function beginCheckout() {
    if (!consented || loading) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/billing/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const result = await readApiResponse<{ error?: string; keyId: string; subscriptionId: string }>(response);
      if (!response.ok) throw new Error(result.error || "We could not start secure checkout.");
      if (!await loadRazorpayCheckout() || !window.Razorpay) throw new Error("Razorpay Checkout did not load. Check your connection and try again.");

      const checkout = new window.Razorpay({
        key: result.keyId,
        subscription_id: result.subscriptionId,
        name: "Grolyx",
        description: (plan === "growth" ? "Growth" : "Portfolio") + " monthly plan · up to " + businessLimit + " businesses",
        image: "/grolyx-mark.png",
        prefill: { name, email },
        notes: { plan },
        theme: { color: "#1b5d3d" },
        handler: async (payment) => {
          setLoading(true);
          try {
            const verification = await fetch("/api/billing/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payment),
            });
            const verified = await readApiResponse<{ error?: string; message?: string }>(verification);
            if (!verification.ok) throw new Error(verified.error || "Payment verification failed.");
            setMessage(verified.message || "Razorpay is confirming your subscription.");
            router.refresh();
          } catch (verificationError) {
            setError(verificationError instanceof Error ? verificationError.message : "We could not verify this payment.");
          } finally {
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      checkout.on("payment.failed", (failure) => {
        setError(failure.error?.description || "The payment was not completed. You can try again.");
        setLoading(false);
      });
      checkout.open();
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : "We could not start secure checkout.");
      setLoading(false);
    }
  }

  return <div className={selected ? "rounded-2xl border border-primary/25 bg-primary/[0.035] p-4" : "rounded-2xl border border-border bg-background/65 p-4"}>
    <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-muted-foreground"><input type="checkbox" checked={consented} onChange={(event) => setConsented(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-primary" /><span>I authorize recurring charges of ₹{amountRupees.toLocaleString("en-IN")} per month for this plan until I cancel it. The subscription is managed securely by Razorpay.</span></label>
    <Button type="button" className="mt-4 w-full" disabled={!consented || loading} onClick={beginCheckout}>{loading ? <><LoaderCircle size={15} className="animate-spin" /> Opening secure checkout…</> : <><LockKeyhole size={15} /> Continue to Razorpay</>}</Button>
    {error && <p role="alert" className="mt-3 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-xs leading-5 text-coral">{error}</p>}
    {message && <p role="status" className="mt-3 rounded-xl border border-emerald/25 bg-emerald/10 px-3 py-2 text-xs leading-5 text-emerald">{message}</p>}
  </div>;
}
