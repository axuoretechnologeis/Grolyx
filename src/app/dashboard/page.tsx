import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, ArrowUpRight, Building2, CircleDollarSign, Plus, Sparkles } from "lucide-react";
import { auth } from "@/auth";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";
import { cn, formatCurrency, todayIsoDate } from "@/lib/utils";
import { dbConnect } from "@/server/db/connection";
import Business from "@/server/models/Business";
import DailyReport from "@/server/models/DailyReport";
import User from "@/server/models/User";
import { getBusinessLimit, getEntitledPlan, PLAN_CATALOG } from "@/server/billing/plans";

type Card = { id: string; name: string; industry: string; headCount: number; kpiCount: number; report: null | { metricsData: Record<string, unknown>; reportDate: string }; revenue: number };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.roleContext === "admin") redirect("/admin");
  if (session.user.roleContext === "head") redirect("/head/dashboard");
  await dbConnect();
  const owner = await User.findById(session.user.id).select("plan billingStatus billingCurrentEnd");
  if (!owner) redirect("/login");
  const entitledPlan = getEntitledPlan(owner);
  const businessLimit = getBusinessLimit(owner);
  const businesses = await Business.find({ ownerId: session.user.id, isArchived: false }).sort({ createdAt: -1 });
  const businessIds = businesses.map((business) => business._id);
  const today = todayIsoDate();
  const reports = businessIds.length ? await DailyReport.find({ businessId: { $in: businessIds }, reportDate: today }) : [];
  const reportByBusiness = new Map(reports.map((report) => [report.businessId.toString(), report]));
  const cards: Card[] = businesses.map((business) => {
    const report = reportByBusiness.get(business._id.toString());
    const raw = report?.metricsData instanceof Map ? Object.fromEntries(report.metricsData) : report?.metricsData || {};
    const revenueKpi = business.kpis.find((kpi) => /revenue|sales/i.test(kpi.name) && kpi.type !== "text");
    const revenue = revenueKpi ? Number((raw as Record<string, unknown>)[revenueKpi._id.toString()] || 0) : 0;
    return { id: business._id.toString(), name: business.name, industry: business.industry || "Business", headCount: business.headIds.length, kpiCount: business.kpis.length, report: report ? { reportDate: report.reportDate, metricsData: raw as Record<string, unknown> } : null, revenue: Number.isFinite(revenue) ? revenue : 0 };
  });
  const totalRevenue = cards.reduce((sum, business) => sum + (business.report ? business.revenue : 0), 0);
  const submitted = cards.filter((business) => business.report).length;
  return <DashboardShell active="overview">
    <div className="mx-auto max-w-6xl">
      <section aria-labelledby="overview-title" className="dashboard-hero mb-7 rounded-[28px] px-5 py-7 sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-grid opacity-20" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-primary/10 blur-[100px]" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[.2em] text-primary"><span aria-hidden="true" className="h-px w-6 bg-primary/60" />Owner overview</p>
            <h1 id="overview-title" className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-4xl">Your portfolio, <span className="text-[#a87d1e]">at a glance.</span></h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Today’s numbers and reporting status across your businesses.</p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end"><p className="text-xs font-medium text-muted-foreground">{PLAN_CATALOG[entitledPlan].name} · {cards.length} of {businessLimit} businesses</p><Link href={cards.length >= businessLimit ? "/dashboard/billing" : "/dashboard/businesses/new"} className="btn-gold group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto">{cards.length >= businessLimit ? <>View plans <ArrowRight size={16} /></> : <><Plus size={16} /> Add a business</>}</Link></div>
        </div>
      </section>

      <section aria-label="Portfolio summary" className="mb-9 grid gap-3 sm:grid-cols-3">
        <div className="dashboard-surface p-5">
          <div aria-hidden="true" className="absolute -right-8 -top-12 h-28 w-28 rounded-full bg-primary/[0.07] blur-3xl" />
          <div className="relative flex items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">Revenue today</p><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary"><CircleDollarSign size={18} /></span></div>
          <p className="relative mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{formatCurrency(totalRevenue)}</p><p className="relative mt-1.5 text-xs text-muted-foreground">Across reports received today</p>
        </div>
        <div className="dashboard-surface p-5">
          <div aria-hidden="true" className="absolute -right-8 -top-12 h-28 w-28 rounded-full bg-primary/[0.07] blur-3xl" />
          <div className="relative flex items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">Submissions today</p><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary"><Activity size={18} /></span></div>
          <p className="relative mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{submitted}<span className="ml-1 text-base font-medium text-muted-foreground">/ {cards.length}</span></p><p className="relative mt-1.5 text-xs text-muted-foreground">Business heads reporting today</p>
        </div>
        <div className="dashboard-surface p-5">
          <div aria-hidden="true" className="absolute -right-8 -top-12 h-28 w-28 rounded-full bg-primary/[0.07] blur-3xl" />
          <div className="relative flex items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">Active businesses</p><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary"><Building2 size={18} /></span></div>
          <p className="relative mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{cards.length}</p><p className="relative mt-1.5 text-xs text-muted-foreground">In your workspace</p>
        </div>
      </section>

      <section aria-labelledby="businesses-title">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-primary/85">Workspace</p><h2 id="businesses-title" className="mt-1.5 text-xl font-semibold tracking-tight">Your businesses</h2><p className="mt-1 text-sm text-muted-foreground">Open a business to explore reports and settings.</p></div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-white/65 px-3.5 py-2 text-xs font-medium text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-primary" />{cards.length} active</span>
        </div>
        {cards.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((business) => {
            const status = business.report ? "submitted" : business.headCount ? "pending" : "none";
            return <Link key={business.id} href={"/dashboard/business/" + business.id} className="dashboard-surface group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_18px_40px_-24px_rgba(44,91,54,.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-primary/[0.055] blur-3xl transition-opacity group-hover:opacity-100" />
              <div className="relative flex items-start justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white/70 text-primary transition-colors group-hover:border-primary/25 group-hover:bg-primary/[0.08]"><Building2 size={19} /></div><ArrowUpRight size={17} className="text-muted-foreground transition-colors group-hover:text-primary" /></div>
              <p className="relative mt-5 text-[10px] font-semibold uppercase tracking-[.17em] text-muted-foreground">{business.industry}</p><h3 className="relative mt-1 truncate text-lg font-semibold tracking-tight">{business.name}</h3>
              <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><div><p className="text-[11px] text-muted-foreground">Today</p><p className="mt-1 text-sm font-semibold">{business.report ? (business.revenue ? formatCurrency(business.revenue) : "Report received") : "Awaiting update"}</p></div>
                <span className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium", status === "submitted" ? "border-emerald/20 bg-emerald/10 text-emerald" : status === "pending" ? "border-primary/20 bg-primary/[0.08] text-primary" : "border-border bg-background text-muted-foreground")}><span className={cn("h-1.5 w-1.5 rounded-full", status === "submitted" ? "bg-emerald" : status === "pending" ? "bg-primary" : "bg-muted-foreground")} />{status === "submitted" ? "Submitted today" : status === "pending" ? "Pending report" : "No head appointed"}</span>
              </div>
              <div className="relative mt-4 flex items-center gap-4 text-xs text-muted-foreground"><span>{business.kpiCount} daily metrics</span><span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/20" /><span>{business.headCount ? "Head appointed" : "No active head"}</span></div>
            </Link>;
          })}
          {cards.length < businessLimit ? <Link href="/dashboard/businesses/new" className="group flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white/35 p-6 text-center transition-all hover:border-primary/35 hover:bg-primary/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white/70 text-primary transition-all group-hover:border-primary/25 group-hover:bg-primary/[0.08]"><Plus size={19} /></div><p className="mt-4 font-semibold">Add another business</p><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">Give your next team a shared place for daily reporting.</p><span className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary">Create business <ArrowRight size={15} /></span></Link> : <Link href="/dashboard/billing" className="dashboard-surface group flex min-h-60 flex-col items-center justify-center rounded-2xl border-dashed p-6 text-center transition-all hover:border-primary/35 hover:bg-primary/[0.035]"><div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/[0.08] text-primary"><ArrowRight size={19} /></div><p className="mt-4 font-semibold">Business limit reached</p><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">Your {PLAN_CATALOG[entitledPlan].name.replace("GrolyX ", "")} plan includes {businessLimit} businesses.</p><span className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary">View plan options <ArrowRight size={15} /></span></Link>}
        </div> : <div className="dashboard-surface relative rounded-[28px] border-dashed px-5 py-14 text-center sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-grid opacity-15" /><div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-52 w-52 -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[90px]" />
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/[0.08] text-primary"><Sparkles size={23} /></div><h2 className="relative mt-5 text-xl font-semibold">Start with one business</h2><p className="relative mx-auto mt-2 max-w-lg leading-6 text-muted-foreground">Add the company and daily metrics you want to follow. You can invite a business head whenever you’re ready.</p><Link href="/dashboard/businesses/new" className="btn-gold relative mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"><Plus size={16} /> Add your first business</Link>
        </div>}
      </section>
    </div>
  </DashboardShell>;
}
