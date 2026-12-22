import { NextResponse } from "next/server";
import { requireRoleContext } from "@/server/auth/session";
import { getEntitledPlan, PLAN_CATALOG, getRazorpayPlanId, isPaidPlan } from "@/server/billing/plans";
import { razorpayRequest, type RazorpayPlan, type RazorpaySubscription } from "@/server/billing/razorpay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const context = await requireRoleContext("owner");
    if (!context) return NextResponse.json({ error: "Please sign in as an owner." }, { status: 401 });

    const body = await request.json();
    const plan = body?.plan;
    if (!isPaidPlan(plan)) return NextResponse.json({ error: "Choose the Growth or Portfolio plan." }, { status: 400 });
    const planId = getRazorpayPlanId(plan);
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    if (!keyId || !process.env.RAZORPAY_KEY_SECRET || !planId) {
      return NextResponse.json({ error: "Razorpay is not fully configured yet. Add its API keys and both plan IDs in Vercel." }, { status: 503 });
    }

    const now = Date.now();
    const existingId = context.user.razorpaySubscriptionId;
    if (["active", "authenticated", "pending"].includes(context.user.billingStatus || "") || getEntitledPlan(context.user) !== "free") {
      return NextResponse.json({ error: "Your current subscription is still active or being confirmed. Open Plan & billing to check its status." }, { status: 409 });
    }
    if (existingId && context.user.billingStatus === "created" && context.user.billingAuthExpiresAt && context.user.billingAuthExpiresAt.getTime() > now) {
      if (context.user.plan !== plan) return NextResponse.json({ error: "Finish or let your pending subscription expire before choosing a different plan." }, { status: 409 });
      return NextResponse.json({ keyId, subscriptionId: existingId, plan: PLAN_CATALOG[plan] });
    }

    const planDetails = await razorpayRequest<RazorpayPlan>("/plans/" + encodeURIComponent(planId), "GET");
    const planItem = planDetails.item;
    if (planDetails.id !== planId || planDetails.period !== "monthly" || planDetails.interval !== 1 || !planItem || planItem.amount !== PLAN_CATALOG[plan].amountRupees * 100 || planItem.currency !== "INR") {
      return NextResponse.json({ error: "The configured Razorpay plan must match the displayed monthly price in INR. Check the plan ID in Vercel." }, { status: 503 });
    }

    const authExpiresAt = new Date(now + 24 * 60 * 60 * 1000);
    const created = await razorpayRequest<RazorpaySubscription>("/subscriptions", "POST", {
      plan_id: planId,
      total_count: 1200,
      quantity: 1,
      customer_notify: true,
      expire_by: Math.floor(authExpiresAt.getTime() / 1000),
      notes: { owner_id: context.user._id.toString(), plan },
    });

    context.user.plan = plan;
    context.user.billingStatus = "created";
    context.user.razorpaySubscriptionId = created.id;
    context.user.razorpayPlanId = planId;
    context.user.billingAuthExpiresAt = authExpiresAt;
    context.user.billingCurrentEnd = null;
    context.user.billingCancelAtPeriodEnd = false;
    await context.user.save();

    return NextResponse.json({ keyId, subscriptionId: created.id, plan: PLAN_CATALOG[plan] }, { status: 201 });
  } catch (error) {
    console.error("Razorpay subscription creation failed", error);
    return NextResponse.json({ error: "We could not start checkout. Please check your Razorpay setup and try again." }, { status: 502 });
  }
}
