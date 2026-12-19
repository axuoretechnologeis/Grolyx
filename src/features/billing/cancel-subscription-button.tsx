"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CancelSubscriptionButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    if (!window.confirm("Schedule your subscription to stop renewing after the current billing period?")) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/billing/cancel", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not schedule cancellation.");
      router.refresh();
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : "We could not schedule cancellation.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="space-y-2"><Button type="button" variant="secondary" onClick={cancel} disabled={loading}>{loading ? <><LoaderCircle size={15} className="animate-spin" /> Scheduling…</> : "Cancel at period end"}</Button>{error && <p role="alert" className="text-xs text-coral">{error}</p>}</div>;
}
