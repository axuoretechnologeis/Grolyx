import { NextResponse } from "next/server";
import { requireRoleContext } from "@/server/auth/session";
import { getRazorpayPlanId, isPaidPlan } from "@/server/billing/plans";
import { razorpayRequest, verifySubscriptionCheckoutSignature, type RazorpaySubscription } from "@/server/billing/razorpay";
import User from "@/server/models/User";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const context = await requireRoleContext("owner");
  if (!context) return NextResponse.json({ error: "Please sign in as an owner." }, { status: 401 });

  try {
    const body = await request.json();
    const paymentId = String(body?.razorpay_payment_id || "");
    const subscriptionId = String(body?.razorpay_subscription_id || "");
    const signature = String(body?.razorpay_signature || "");
    if (!/^pay_[A-Za-z0-9]+$/.test(paymentId) || !/^sub_[A-Za-z0-9]+$/.test(subscriptionId) || !/^[a-f\d]{64}$/i.test(signature)) {
      return NextResponse.json({ error: "Razorpay returned an invalid payment response." }, { status: 400 });
    }
    if (context.user.razorpaySubscriptionId !== subscriptionId || !isPaidPlan(context.user.plan)) {
      return NextResponse.json({ error: "This subscription does not belong to your current checkout." }, { status: 409 });
    }
    if (!verifySubscriptionCheckoutSignature(paymentId, subscriptionId, signature)) {
      return NextResponse.json({ error: "We could not verify the Razorpay payment signature." }, { status: 400 });
    }

    const subscription = await razorpayRequest<RazorpaySubscription>("/subscriptions/" + encodeURIComponent(subscriptionId), "GET");
    const expectedPlanId = getRazorpayPlanId(context.user.plan);
    if (subscription.id !== subscriptionId || subscription.plan_id !== expectedPlanId || subscription.notes?.owner_id !== context.user._id.toString() || subscription.notes?.plan !== context.user.plan) {
      return NextResponse.json({ error: "The Razorpay subscription does not match this account or plan." }, { status: 400 });
    }

    const update: Record<string, unknown> = { billingStatus: subscription.status };
    if (typeof subscription.current_end === "number" && subscription.current_end > 0) update.billingCurrentEnd = new Date(subscription.current_end * 1000);
    if (["created", "authenticated", "pending", "active"].includes(subscription.status)) {
      await User.updateOne({ _id: context.user._id, razorpaySubscriptionId: subscriptionId, billingStatus: { $in: ["created", "authenticated", "pending"] } }, { $set: update });
    }
    const latest = await User.findById(context.user._id).select("plan billingStatus");
    const active = latest?.plan === context.user.plan && latest.billingStatus === "active";
    return NextResponse.json({ success: true, active, status: subscription.status, message: active ? "Your plan is active." : "Razorpay accepted the authorization. Your plan will activate when Razorpay confirms the subscription." });
  } catch {
    return NextResponse.json({ error: "We could not verify the Razorpay subscription. Check the subscription in Razorpay and try again." }, { status: 502 });
  }
}
