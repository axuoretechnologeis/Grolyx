import { createHmac, timingSafeEqual } from "node:crypto";

export type RazorpaySubscription = {
  id: string;
  plan_id: string;
  status: string;
  current_start?: number | null;
  current_end?: number | null;
  notes?: Record<string, string>;
};

export type RazorpayPayment = {
  id: string;
  subscription_id?: string | null;
  status: string;
  amount: number;
  amount_refunded?: number;
  currency: string;
  created_at: number;
};

export type RazorpayPlan = {
  id: string;
  period: string;
  interval: number;
  item?: { amount?: number; currency?: string };
};

export async function razorpayRequest<T>(path: string, method: "GET" | "POST", body?: Record<string, unknown>): Promise<T> {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) throw new Error("Razorpay server keys are not configured.");

  const response = await fetch("https://api.razorpay.com/v1" + path, {
    method,
    headers: {
      Authorization: "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64"),
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
  const result = await response.json().catch(() => null) as (T & { error?: { description?: string } }) | null;
  if (!response.ok || !result) throw new Error(result?.error?.description || "Razorpay request failed.");
  return result;
}

export function verifyHmac(secret: string, message: string, signature: string) {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(message).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function verifySubscriptionCheckoutSignature(paymentId: string, subscriptionId: string, signature: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) throw new Error("Razorpay server keys are not configured.");
  return verifyHmac(secret, paymentId + "|" + subscriptionId, signature);
}
