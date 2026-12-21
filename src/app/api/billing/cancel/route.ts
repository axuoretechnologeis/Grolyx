import { NextResponse } from "next/server";
import { requireRoleContext } from "@/server/auth/session";
import { razorpayRequest, type RazorpayPayment, type RazorpaySubscription } from "@/server/billing/razorpay";
import User from "@/server/models/User";

export const runtime = "nodejs";

type PaymentCollection = { items?: RazorpayPayment[] };

export async function POST() {
  const context = await requireRoleContext("owner");
  if (!context) return NextResponse.json({ error: "Please sign in as an owner." }, { status: 401 });
  const subscriptionId = context.user.razorpaySubscriptionId;
  if (!subscriptionId) return NextResponse.json({ error: "There is no active subscription to cancel." }, { status: 409 });
  if (context.user.billingStatus === "cancelled" || context.user.plan === "free") {
    return NextResponse.json({ success: true, refundedRupees: 0, message: "Your subscription is already cancelled." });
  }

  try {
    const subscription = await razorpayRequest<RazorpaySubscription>("/subscriptions/" + encodeURIComponent(subscriptionId), "GET");
    if (subscription.status === "cancelled" || subscription.status === "completed") {
      const endedAt = new Date();
      await User.updateOne(
        { _id: context.user._id, razorpaySubscriptionId: subscriptionId },
        { $set: { plan: "free", billingStatus: subscription.status, billingCancelAtPeriodEnd: false, billingCurrentEnd: endedAt } },
      );
      return NextResponse.json({ success: true, refundedRupees: 0, message: "Your subscription is already cancelled." });
    }
    if (subscription.status !== "active") {
      return NextResponse.json({ error: "Razorpay does not show an active subscription. Contact Grolyx support for help." }, { status: 409 });
    }

    const now = Math.floor(Date.now() / 1000);
    const periodStart = subscription.current_start;
    const periodEnd = subscription.current_end;
    if ((typeof periodStart === "number") !== (typeof periodEnd === "number")) {
      return NextResponse.json({ error: "Razorpay did not provide the current billing period, so Grolyx cannot safely calculate your refund. Contact info.grolyx@gmail.com." }, { status: 502 });
    }
    let refundPaise = 0;
    let refundTotalPaise = 0;
    let hadCurrentCharge = false;

    if (typeof periodStart === "number" && typeof periodEnd === "number" && periodEnd > periodStart && now < periodEnd) {
      const to = Math.min(now, periodEnd);
      const payments = await razorpayRequest<PaymentCollection>(`/payments?from=${periodStart}&to=${to}&count=100`, "GET");
      const latestCaptured = (payments.items || [])
        .filter((payment) => payment.subscription_id === subscriptionId && payment.status === "captured" && payment.currency === "INR" && payment.created_at >= periodStart && payment.created_at <= to)
        .sort((left, right) => right.created_at - left.created_at)[0];

      if (latestCaptured && latestCaptured.amount > 0) {
        hadCurrentCharge = true;
        const remainingShare = Math.max(0, Math.min(1, (periodEnd - now) / (periodEnd - periodStart)));
        const proratedTotal = Math.floor(latestCaptured.amount * remainingShare);
        const alreadyRefunded = Math.max(0, latestCaptured.amount_refunded || 0);
        refundPaise = Math.max(0, Math.min(proratedTotal - alreadyRefunded, latestCaptured.amount - alreadyRefunded));
        refundTotalPaise = Math.min(proratedTotal, alreadyRefunded + refundPaise);
        if (refundPaise > 0) {
          await razorpayRequest(`/payments/${encodeURIComponent(latestCaptured.id)}/refund`, "POST", {
            amount: refundPaise,
            notes: { reason: "Grolyx subscription cancelled; prorated unused time refund" },
          });
        }
      }
    }

    await razorpayRequest<RazorpaySubscription>("/subscriptions/" + encodeURIComponent(subscriptionId) + "/cancel", "POST", { cancel_at_cycle_end: false });
    const endedAt = new Date();
    await User.updateOne(
      { _id: context.user._id, razorpaySubscriptionId: subscriptionId },
      { $set: { plan: "free", billingStatus: "cancelled", billingCancelAtPeriodEnd: false, billingCurrentEnd: endedAt } },
    );

    const refundedRupees = refundTotalPaise / 100;
    return NextResponse.json({
      success: true,
      refundedRupees,
      message: refundedRupees > 0
        ? `Your subscription is cancelled. Razorpay is processing your ₹${refundedRupees.toLocaleString("en-IN")} refund.`
        : hadCurrentCharge
          ? "Your subscription is cancelled. There was no remaining unused paid time to refund."
          : "Your subscription is cancelled. There was no paid charge in the current billing period to refund.",
    });
  } catch {
    return NextResponse.json({ error: "We could not complete cancellation and its refund. Your subscription may still be active; contact info.grolyx@gmail.com before trying again." }, { status: 502 });
  }
}
