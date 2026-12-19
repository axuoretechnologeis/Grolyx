"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function LoginForm({ callbackUrl, defaultRole = "owner" }: { callbackUrl?: string; defaultRole?: "owner" | "head" | "admin" }) {
  const router = useRouter();
  const [roleContext, setRoleContext] = useState<"owner" | "head" | "admin">(defaultRole);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const result = await signIn("credentials", { email: String(data.get("email") || ""), password: String(data.get("password") || ""), roleContext, redirect: false });
    if (result?.error) { setError("Those sign-in details did not match an account with that role."); setLoading(false); return; }
    const safeCallback = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "";
    router.push(safeCallback || (roleContext === "head" ? "/head/dashboard" : roleContext === "admin" ? "/admin" : "/dashboard"));
    router.refresh();
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div><Label htmlFor="roleContext">Sign in as</Label><div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-background p-1">{(["owner", "head", "admin"] as const).map((role) => <button key={role} type="button" onClick={() => setRoleContext(role)} aria-pressed={roleContext === role} className={cn("min-h-10 rounded-lg px-1 text-xs font-medium transition-colors sm:text-sm", roleContext === role ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground")}>{role === "head" ? "Business head" : role === "admin" ? "Admin" : "Owner"}</button>)}</div>{roleContext === "admin" && <p className="mt-2 text-xs text-muted-foreground">Restricted to authorized email addresses.</p>}</div>
      <div><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></div>
      <div><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required /></div>
      {error && <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2.5 text-sm text-coral">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>{loading ? <><LoaderCircle size={16} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={16} /></>}</Button>
      <p className="text-center text-sm text-muted-foreground">New to Grolyx? <Link href="/register" className="font-semibold text-primary hover:underline">Create an owner account</Link></p>
    </form>
  );
}

export function RegisterForm({ selectedPlan = null }: { selectedPlan?: "free" | "growth" | "portfolio" | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: String(form.get("fullName") || ""), email: String(form.get("email") || ""), password: String(form.get("password") || "") }),
    });
    const result = await response.json();
    if (!response.ok) { setError(result.error || "Could not create your account."); setLoading(false); return; }
    const next = new URLSearchParams({ registered: "1" });
    if (selectedPlan) next.set("plan", selectedPlan);
    router.push("/login?" + next.toString());
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      {selectedPlan && <div className="rounded-xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-sm"><p className="font-semibold text-foreground">Selected plan: {selectedPlan === "free" ? "GrolyX Free" : selectedPlan === "growth" ? "GrolyX Growth · ₹999/month" : "GrolyX Portfolio · ₹1,499/month"}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">After creating your account, sign in to continue to plan setup. Paid plan access starts only after Razorpay confirms your subscription.</p></div>}
      <div><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" autoComplete="name" placeholder="Your name" minLength={2} maxLength={100} required /></div>
      <div><Label htmlFor="email">Work email</Label><Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></div>
      <div><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="new-password" minLength={10} placeholder="At least 10 characters" required /><p className="mt-2 text-xs text-muted-foreground">Use at least 10 characters. A password manager is welcome.</p></div>
      {error && <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2.5 text-sm text-coral">{error}{error.includes("already exists") && <> <Link href={selectedPlan && selectedPlan !== "free" ? "/login?plan=" + selectedPlan : "/login"} className="font-semibold underline underline-offset-2">Sign in to continue</Link></>}</p>}
      <Button type="submit" className="w-full" disabled={loading}>{loading ? <><LoaderCircle size={16} className="animate-spin" /> Creating workspace…</> : <>Create owner account <ArrowRight size={16} /></>}</Button>
      <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href={selectedPlan && selectedPlan !== "free" ? "/login?plan=" + selectedPlan : "/login"} className="font-semibold text-primary hover:underline">Sign in</Link></p>
    </form>
  );
}

export function AuthPageFrame({ children, eyebrow, title, description }: { children: React.ReactNode; eyebrow: string; title: string; description: string }) {
  return (
    <main className="landing-auth relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-7 sm:px-6 sm:py-10">
      <div aria-hidden="true" className="landing-auth-backdrop absolute inset-0" />
      <div className="landing-auth-card relative grid w-full max-w-6xl overflow-hidden rounded-[30px] border shadow-[0_30px_100px_rgba(48,66,42,.18)] md:grid-cols-[.9fr_1.1fr]">
        <div className="landing-auth-aside relative hidden min-h-[680px] flex-col justify-between overflow-hidden p-9 lg:p-12 md:flex">
          <div aria-hidden="true" className="absolute -left-20 bottom-10 h-64 w-64 rounded-full bg-[#d6c16a]/20 blur-[90px]" />
          <Link href="/" className="relative inline-flex w-fit items-center rounded-md bg-[#fbf8ef] px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Image src="/grolyx-header-logo.png" alt="Grolyx" width={183} height={51} className="h-10 w-[148px] object-contain" priority /></Link>
          <div className="relative"><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#a87d1e]">Daily operations, in focus</p><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#173a28] lg:text-4xl">Make every business easier to run.</h2><p className="mt-4 max-w-sm text-sm leading-6 text-[#59675c]">A consistent daily picture for the people leading the work and the people seeing the whole portfolio.</p></div>
          <p className="relative text-xs text-[#637064]">One workspace. A clearer next move.</p>
        </div>
        <div className="landing-auth-form p-6 sm:p-10 md:p-12 lg:p-14">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft size={15} /> Back to Grolyx</Link>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#a87d1e]">{eyebrow}</p>
          <h1 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-[#173a28] sm:text-4xl">{title}</h1>
          <p className="mt-3 mb-8 leading-6 text-muted-foreground">{description}</p>{children}
        </div>
      </div>
    </main>
  );
}
