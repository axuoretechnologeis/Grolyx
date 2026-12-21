import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, CreditCard, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";
import { CancelSubscriptionButton } from "@/features/billing/cancel-subscription-button";
import { SubscriptionCheckout } from "@/features/billing/subscription-checkout";
import { dbConnect } from "@/server/db/connection";
import { getBusinessLimit, getEntitledPlan, isPaidPlan, PLAN_CATALOG } from "@/server/billing/plans";
import User from "@/server/models/User";

const paidPlans = ["growth", "portfolio"] as const;

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.roleContext === "head") redirect("/head/dashboard");
  if (session.user.roleContext === "admin") redirect("/admin");
  const params = await searchParams;
  await dbConnect();
  const owner = await User.findById(session.user.id).select("fullName email plan billingStatus billingCurrentEnd billingAuthExpiresAt billingCancelAtPeriodEnd razorpaySubscriptionId");
  if (!owner) redirect("/login");

  const currentPlan = getEntitledPlan(owner);
  const currentLimit = getBusinessLimit(owner);
  const hasPaidAccess = currentPlan !== "free";
  const pendingActivation = Boolean(owner.razorpaySubscriptionId && ["authenticated", "pending"].includes(owner.billingStatus || ""));
  const pendingCheckout = Boolean(owner.razorpaySubscriptionId && owner.billingStatus === "created" && owner.billingAuthExpiresAt && owner.billingAuthExpiresAt.getTime() > Date.now());
  const requestedPlan = isPaidPlan(params.plan) ? params.plan : null;
  const periodEnd = owner.billingCurrentEnd ? new Date(owner.billingCurrentEnd).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : null;

  return <DashboardShell active="billing">
    <div className="mx-auto max-w-5xl space-y-7">
      <header className="dashboard-hero rounded-[28px] px-5 py-7 sm:px-8 sm:py-8">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"><ArrowLeft size={15} /> Owner dashboard</Link>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[.18em] text-primary">Plan &amp; billing</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Pick a plan that fits your portfolio.</h1>
        <p className="mt-3 max-w-2xl leading-6 text-muted-foreground">Your plan controls how many active businesses you can manage. Payments and recurring authorization are handled by Razorpay.</p>
      </header>

      <section className="dashboard-surface flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Current access</p><h2 className="mt-1 text-xl font-semibold">{PLAN_CATALOG[currentPlan].name}</h2><p className="mt-1 text-sm text-muted-foreground">Up to {currentLimit} active business{currentLimit === 1 ? "" : "es"}</p>{owner.billingStatus !== "active" && !hasPaidAccess && owner.billingStatus !== "none" && <p className="mt-2 text-xs text-muted-foreground">Payment status: {owner.billingStatus}. Your paid features activate after Razorpay confirms the subscription.</p>}{owner.billingCancelAtPeriodEnd && periodEnd && <p className="mt-2 text-xs text-muted-foreground">Renewal is cancelled. Paid access remains until {periodEnd}.</p>}</div>
        {hasPaidAccess && owner.billingStatus === "active" && !owner.billingCancelAtPeriodEnd && <CancelSubscriptionButton />}
      </section>

      <section aria-label="Available plans" className="grid gap-4 lg:grid-cols-2">
        {paidPlans.map((plan) => {
          const details = PLAN_CATALOG[plan];
          const isCurrent = currentPlan === plan;
          const isSelected = requestedPlan === plan;
          return <article key={plan} className={`dashboard-surface flex flex-col rounded-2xl p-5 sm:p-6 ${isSelected ? "border-primary/40 ring-2 ring-primary/15" : ""}`}>
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-primary">{plan === "growth" ? "Popular" : "Best value"}</p><h2 className="mt-2 text-xl font-semibold">{details.name}</h2></div>{isCurrent && <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Current plan</span>}</div>
            <p className="mt-4 flex items-baseline gap-2"><span className="text-4xl font-semibold tracking-tight">₹{details.amountRupees.toLocaleString("en-IN")}</span><span className="text-sm text-muted-foreground">/ month</span></p>
            <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground"><li className="flex items-center gap-2"><Check size={16} className="text-primary" /> Up to {details.businessLimit} businesses</li><li className="flex items-center gap-2"><Check size={16} className="text-primary" /> One owner account</li><li className="flex items-center gap-2"><Check size={16} className="text-primary" /> Private team workspaces</li></ul>
            <div className="mt-6 flex-1">
              {hasPaidAccess ? isCurrent ? <div className="rounded-2xl border border-emerald/20 bg-emerald/10 p-4 text-sm text-emerald">This plan is active for your account.{periodEnd && <span className="mt-1 block text-xs">Current billing period ends {periodEnd}.</span>}</div> : <p className="rounded-2xl border border-border bg-background/70 p-4 text-sm leading-6 text-muted-foreground">Cancel your current plan to end access immediately. Grolyx will automatically refund the unused paid time before you choose another plan.</p> : pendingActivation && owner.plan === plan ? <p className="rounded-2xl border border-primary/20 bg-primary/[0.05] p-4 text-sm leading-6 text-muted-foreground">Razorpay accepted your authorization. We’re waiting for its verified subscription update before enabling this plan. Refresh this page in a moment.</p> : pendingActivation || pendingCheckout && owner.plan !== plan ? <p className="rounded-2xl border border-border bg-background/70 p-4 text-sm leading-6 text-muted-foreground">A checkout for {owner.plan === "growth" ? "Growth" : "Portfolio"} is already pending. Finish that checkout or wait for it to expire before selecting another plan.</p> : <SubscriptionCheckout plan={plan} name={owner.fullName} email={owner.email} amountRupees={details.amountRupees} businessLimit={details.businessLimit} selected={isSelected} />}
            </div>
          </article>;
        })}
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-border bg-white/50 p-4 text-xs leading-5 text-muted-foreground"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" /><p>Monthly plans renew automatically until cancelled. Your plan limits apply after Razorpay verifies payment. See <Link href="/terms" className="font-semibold text-primary underline underline-offset-2">Terms</Link> and contact <a href="mailto:info.grolyx@gmail.com" className="font-semibold text-primary underline underline-offset-2">Grolyx support</a> for billing help.</p><CreditCard size={16} className="hidden shrink-0 text-primary sm:block" /></div>
    </div>
  </DashboardShell>;
}
