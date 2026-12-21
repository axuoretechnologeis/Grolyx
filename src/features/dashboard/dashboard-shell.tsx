import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import Image from "next/image";
import { ArrowUpRight, Building2, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export async function DashboardShell({
  children,
  active = "overview",
  role = "owner",
}: {
  children: React.ReactNode;
  active?: string;
  role?: "owner" | "head";
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const homeHref = role === "head" ? "/head/dashboard" : "/dashboard";
  const nav = role === "head" ? [{ label: "My daily reports", href: "/head/dashboard", key: "reports" }] : [{ label: "Overview", href: "/dashboard", key: "overview" }, { label: "Plan & billing", href: "/dashboard/billing", key: "billing" }];
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 shadow-[0_8px_28px_-24px_rgba(37,72,46,.32)] backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href={homeHref} aria-label="Grolyx home" className="flex h-12 shrink-0 items-center rounded-md transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Image src="/grolyx-header-logo.png?v=5d7a229" alt="Grolyx" width={183} height={51} className="h-12 w-[146px] object-cover object-top sm:h-14 sm:w-[160px]" priority /></Link>
          <div className="flex items-center gap-2 sm:gap-4"><div className="hidden text-right sm:block"><p className="text-sm font-medium">{session.user.name}</p><p className="mt-0.5 text-xs capitalize text-muted-foreground">{role === "head" ? "Business head" : "Business owner"}</p></div><div aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9c984] bg-[#f4efd9] text-sm font-semibold text-[#1b5d3d]">{(session.user.name || "G").charAt(0).toUpperCase()}</div><form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button type="submit" aria-label="Sign out" title="Sign out" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfd4b9] bg-white/60 text-[#183323] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><LogOut size={17} /></button></form></div>
        </div>
        <nav aria-label="Workspace" className="soft-scrollbar flex gap-2 overflow-x-auto border-t border-border px-5 py-2.5 lg:hidden sm:px-8">
          {nav.map((item) => <Link key={item.key} href={item.href} aria-current={active === item.key ? "page" : undefined} className={cn("inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors", active === item.key ? "border-primary/25 bg-primary/[0.08] text-foreground" : "border-border bg-white/55 text-muted-foreground hover:bg-white hover:text-foreground")}><Building2 size={15} className={active === item.key ? "text-primary" : ""} />{item.label}</Link>)}
        </nav>
      </header>
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100vh-72px)] border-r border-border px-5 py-8 lg:block">
          <p className="mb-4 flex items-center gap-2 px-3 text-[10px] font-semibold uppercase tracking-[.2em] text-muted-foreground"><span className="h-px w-4 bg-primary/60" />Workspace</p>
          <nav aria-label="Workspace" className="space-y-1.5">
            {nav.map((item) => <Link key={item.key} href={item.href} aria-current={active === item.key ? "page" : undefined} className={cn("group flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all", active === item.key ? "border-primary/20 bg-primary/[0.07] text-foreground shadow-[inset_2px_0_0_#1b5d3d]" : "border-transparent text-muted-foreground hover:border-border hover:bg-white/60 hover:text-foreground")}><Building2 size={17} className={cn("transition-colors", active === item.key ? "text-primary" : "group-hover:text-primary")} />{item.label}</Link>)}
          </nav>
          <div className="dashboard-surface relative mt-10 rounded-2xl p-4">
            <div aria-hidden="true" className="absolute -right-10 -top-12 h-28 w-28 rounded-full bg-primary/10 blur-3xl" />
            <p className="relative text-sm font-semibold">Need a hand?</p><p className="relative mt-2 text-xs leading-5 text-muted-foreground">Set up your team and daily reporting one business at a time.</p><Link href={role === "owner" ? "/dashboard/businesses/new" : "/head/dashboard"} className="relative mt-4 inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-foreground">Continue <ArrowUpRight size={13} /></Link>
          </div>
        </aside>
        <main className="relative isolate min-w-0 overflow-hidden px-4 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hero-wash opacity-45" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hero-grid opacity-20" />
          <div className="relative">{children}</div>
        </main>
      </div>
    </div>
  );
}
