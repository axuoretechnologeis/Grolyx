export type PlanCode = "free" | "growth" | "portfolio";
export type PaidPlanCode = Exclude<PlanCode, "free">;

export const PLAN_CATALOG: Record<PlanCode, { name: string; amountRupees: number; businessLimit: number }> = {
  free: { name: "GrolyX Free", amountRupees: 0, businessLimit: 1 },
  growth: { name: "GrolyX Growth", amountRupees: 999, businessLimit: 3 },
  portfolio: { name: "GrolyX Portfolio", amountRupees: 1499, businessLimit: 5 },
};

export function isPaidPlan(value: unknown): value is PaidPlanCode {
  return value === "growth" || value === "portfolio";
}

export function getPlanFromRazorpayId(planId: string): PaidPlanCode | null {
  if (process.env.RAZORPAY_PLAN_GROWTH && planId === process.env.RAZORPAY_PLAN_GROWTH) return "growth";
  if (process.env.RAZORPAY_PLAN_PORTFOLIO && planId === process.env.RAZORPAY_PLAN_PORTFOLIO) return "portfolio";
  return null;
}

type BillingAccess = {
  plan?: string | null;
  billingStatus?: string | null;
  billingCurrentEnd?: Date | string | null;
};

export function getEntitledPlan(user: BillingAccess): PlanCode {
  if (!isPaidPlan(user.plan)) return "free";
  if (user.billingStatus === "active") return user.plan;
  if ((user.billingStatus === "cancelled" || user.billingStatus === "halted") && user.billingCurrentEnd && new Date(user.billingCurrentEnd).getTime() > Date.now()) {
    return user.plan;
  }
  return "free";
}

export function getBusinessLimit(user: BillingAccess): number {
  return PLAN_CATALOG[getEntitledPlan(user)].businessLimit;
}

export function getRazorpayPlanId(plan: PaidPlanCode): string | null {
  const value = plan === "growth" ? process.env.RAZORPAY_PLAN_GROWTH : process.env.RAZORPAY_PLAN_PORTFOLIO;
  return value?.trim() || null;
}
