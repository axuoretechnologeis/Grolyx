import { AuthPageFrame, LoginForm } from "@/features/auth/auth-forms";
import { isPaidPlan } from "@/server/billing/plans";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; registered?: string; accepted?: string; credentialsUpdated?: string; role?: string; plan?: string }> }) {
  const params = await searchParams;
  const planCallback = isPaidPlan(params.plan) ? "/dashboard/billing?plan=" + params.plan : params.plan === "free" ? "/dashboard" : undefined;
  return <AuthPageFrame eyebrow="Welcome back" title="Sign in to Grolyx" description="Pick up the daily picture where your team left it.">{params.registered === "1" && <p className="mb-5 rounded-xl border border-emerald/30 bg-emerald/10 px-3 py-2.5 text-sm text-emerald">Your owner account is ready. Sign in to continue.</p>}{params.accepted === "1" && <p className="mb-5 rounded-xl border border-emerald/30 bg-emerald/10 px-3 py-2.5 text-sm text-emerald">Appointment accepted. Sign in as a business head to open your workspace.</p>}{params.credentialsUpdated === "1" && <p className="mb-5 rounded-xl border border-emerald/30 bg-emerald/10 px-3 py-2.5 text-sm text-emerald">Admin credentials updated. Sign in with the new email and password.</p>}<LoginForm callbackUrl={params.callbackUrl || planCallback} defaultRole={params.role === "head" ? "head" : "owner"} /></AuthPageFrame>;
}
