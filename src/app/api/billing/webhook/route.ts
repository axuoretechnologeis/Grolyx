import { NextResponse } from "next/server";
import { dbConnect } from "@/server/db/connection";
import User from "@/server/models/User";
import { getPlanFromRazorpayId } from "@/server/billing/plans";
import { verifyHmac } from "@/server/billing/razorpay";

export const runtime = "nodejs";

const eventStatus: Record<string, string> = {
  "subscription.activated": "active",
  "subscription.charged": "active",
  "subscription.resumed": "active",
  "subscription.authenticated": "authenticated",
  "subscription.pending": "pending",
  "subscription.halted": "halted",
  "subscription.paused": "paused",
  "subscription.cancelled": "cancelled",
  "subscription.completed": "completed",
};

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!verifyHmac(secret, rawBody, signature)) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      created_at?: number;
      payload?: { subscription?: { entity?: { id?: string; plan_id?: string; status?: string; current_end?: number | null; notes?: Record<string, string> } } };
    };
    const status = event.event ? eventStatus[event.event] : undefined;
    const subscription = event.payload?.subscription?.entity;
    if (!status || !subscription?.id || !subscription.plan_id) return NextResponse.json({ received: true });

    const plan = getPlanFromRazorpayId(subscription.plan_id);
    const ownerId = subscription.notes?.owner_id;
    if (!plan || !ownerId) return NextResponse.json({ received: true });

    await dbConnect();
    const eventAt = typeof event.created_at === "number" ? new Date(event.created_at * 1000) : new Date();
    const update: Record<string, unknown> = { billingStatus: status, billingLastEventAt: eventAt };
    if (typeof subscription.current_end === "number" && subscription.current_end > 0 && status !== "cancelled") update.billingCurrentEnd = new Date(subscription.current_end * 1000);
    if (status === "cancelled") update.billingCurrentEnd = eventAt;
    if (status === "cancelled" || status === "completed") update.billingCancelAtPeriodEnd = false;

    await User.updateOne({
      _id: ownerId,
      razorpaySubscriptionId: subscription.id,
      razorpayPlanId: subscription.plan_id,
      plan,
      $or: [{ billingLastEventAt: { $exists: false } }, { billingLastEventAt: null }, { billingLastEventAt: { $lte: eventAt } }],
    }, { $set: update });

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
