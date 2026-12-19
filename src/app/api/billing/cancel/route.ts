import { NextResponse } from "next/server";
import { requireRoleContext } from "@/server/auth/session";
import { razorpayRequest, type RazorpaySubscription } from "@/server/billing/razorpay";
import User from "@/server/models/User";

export const runtime = "nodejs";

export async function POST() {
  const context = await requireRoleContext("owner");
  if (!context) return NextResponse.json({ error: "Please sign in as an owner." }, { status: 401 });
  const subscriptionId = context.user.razorpaySubscriptionId;
  if (!subscriptionId || context.user.billingStatus !== "active") {
    return NextResponse.json({ error: "There is no active subscription to cancel." }, { status: 409 });
  }
  if (context.user.billingCancelAtPeriodEnd) return NextResponse.json({ success: true, message: "Your subscription is already scheduled to end." });

  try {
    const subscription = await razorpayRequest<RazorpaySubscription>("/subscriptions/" + encodeURIComponent(subscriptionId) + "/cancel", "POST", { cancel_at_cycle_end: true });
    const update: Record<string, unknown> = { billingCancelAtPeriodEnd: true };
    if (typeof subscription.current_end === "number" && subscription.current_end > 0) update.billingCurrentEnd = new Date(subscription.current_end * 1000);
    await User.updateOne({ _id: context.user._id, razorpaySubscriptionId: subscriptionId }, { $set: update });
    return NextResponse.json({ success: true, message: "Your subscription will end after the current billing period." });
  } catch {
    return NextResponse.json({ error: "We could not schedule cancellation. Check the subscription in Razorpay and try again." }, { status: 502 });
  }
}
