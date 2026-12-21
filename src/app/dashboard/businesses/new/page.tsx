import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, CreditCard } from "lucide-react";
import { auth } from "@/auth";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";
import { BusinessForm } from "@/features/businesses/business-form";
import { dbConnect } from "@/server/db/connection";
import Business from "@/server/models/Business";
import User from "@/server/models/User";
import { getBusinessLimit, getEntitledPlan, PLAN_CATALOG } from "@/server/billing/plans";

export default async function NewBusinessPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.roleContext === "admin") redirect("/admin");
  if (session.user.roleContext !== "owner") redirect("/head/dashboard");
  await dbConnect();
  const owner = await User.findById(session.user.id).select("plan billingStatus billingCurrentEnd");
  if (!owner) redirect("/login");
  const [businessCount] = await Promise.all([Business.countDocuments({ ownerId: owner._id, isArchived: false })]);
  const businessLimit = getBusinessLimit(owner);
  const limitReached = businessCount >= businessLimit;
  return <DashboardShell><div className="mx-auto max-w-4xl">
    <Link href="/dashboard" className="inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft size={15} /> Back to overview</Link>
    <section aria-labelledby="new-business-title" className="dashboard-hero mb-7 mt-4 rounded-[28px] px-5 py-7 sm:px-8 sm:py-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-grid opacity-20" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-primary/10 blur-[100px]" />
      <div className="relative flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#d9c984] bg-[#f4efd9] text-[#a77e1b]"><Building2 size={21} /></div><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">Workspace setup</p><h1 id="new-business-title" className="mt-2 text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Add a <span className="text-[#a87d1e]">business.</span></h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Give your team the context and daily metrics they need to share.</p></div></div>
    </section>
    {limitReached ? <div className="dashboard-surface rounded-2xl p-6 sm:p-8"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><CreditCard size={20} /></div><h2 className="mt-4 text-xl font-semibold">You’ve reached the {PLAN_CATALOG[getEntitledPlan(owner)].name} limit</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">This plan includes {businessLimit} active business{businessLimit === 1 ? "" : "es"}. Upgrade to add another business while keeping the current workspace.</p><Link href="/dashboard/billing" className="btn-gold mt-5 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-primary-foreground">Compare plans</Link></div> : <div className="dashboard-surface rounded-2xl p-5 sm:p-7"><BusinessForm /></div>}
  </div></DashboardShell>;
}
