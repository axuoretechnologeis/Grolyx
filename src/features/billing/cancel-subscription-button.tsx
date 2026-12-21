"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CancelSubscriptionButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function cancel() {
    if (!window.confirm("Cancel your subscription immediately? Paid access will end now and Grolyx will automatically issue a prorated refund for unused paid time.")) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/billing/cancel", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not cancel the subscription.");
      window.alert(result.message || "Your subscription is cancelled.");
      setMessage(result.message || "Your subscription is cancelled.");
      router.refresh();
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : "We could not cancel the subscription.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="space-y-2"><Button type="button" variant="secondary" onClick={cancel} disabled={loading}>{loading ? <><LoaderCircle size={15} className="animate-spin" /> Cancelling…</> : "Cancel now and refund unused time"}</Button>{message && <p role="status" className="max-w-xs text-xs leading-5 text-emerald">{message}</p>}{error && <p role="alert" className="max-w-xs text-xs leading-5 text-coral">{error}</p>}</div>;
}
