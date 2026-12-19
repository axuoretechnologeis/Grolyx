import { AuthPageFrame, RegisterForm } from "@/features/auth/auth-forms";
import type { PlanCode } from "@/server/billing/plans";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const requestedPlan = (await searchParams).plan;
  const plan: PlanCode | null = requestedPlan === "free" || requestedPlan === "growth" || requestedPlan === "portfolio" ? requestedPlan : null;
  return <AuthPageFrame eyebrow="Get started" title="Build your workspace" description="Create your owner account and add your first business when you’re ready."><RegisterForm selectedPlan={plan} /></AuthPageFrame>;
}
