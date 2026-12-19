import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/server/db/connection";
import { requireRoleContext } from "@/server/auth/session";
import Business from "@/server/models/Business";
import User from "@/server/models/User";
import { getBusinessLimit } from "@/server/billing/plans";
import type { KpiInput, KpiType } from "@/features/businesses/templates";

class BusinessLimitReached extends Error {}

const allowedTypes: KpiType[] = ["currency", "number", "percentage", "text"];
function cleanKpis(value: unknown): Array<KpiInput & { id?: string }> | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 20) return null;
  const result: Array<KpiInput & { id?: string }> = [];
  for (const item of value) {
    const name = String(item?.name || "").trim();
    const type = item?.type as KpiType;
    if (!name || name.length > 80 || !allowedTypes.includes(type)) return null;
    if (result.some((kpi) => kpi.name.toLowerCase() === name.toLowerCase())) return null;
    result.push({ id: typeof item.id === "string" ? item.id : undefined, name, type, isRequired: Boolean(item?.isRequired) });
  }
  return result;
}

export async function POST(request: Request) {
  const context = await requireRoleContext("owner");
  if (!context) return NextResponse.json({ error: "Please sign in as an owner." }, { status: 401 });
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const websiteUrl = String(body.websiteUrl || "").trim();
    const industry = String(body.industry || "").trim();
    const description = String(body.description || "").trim();
    const kpis = cleanKpis(body.kpis);
    if (!name || name.length > 120) return NextResponse.json({ error: "Business name is required." }, { status: 400 });
    if (websiteUrl && !/^https?:\/\/.+\..+/.test(websiteUrl)) return NextResponse.json({ error: "Enter a website address beginning with http:// or https://." }, { status: 400 });
    if (!kpis) return NextResponse.json({ error: "Add 1–20 unique daily metrics." }, { status: 400 });
    await dbConnect();
    const dbSession = await mongoose.startSession();
    let businessId = "";
    try {
      await dbSession.withTransaction(async () => {
        const user = await User.findOneAndUpdate({ _id: context.user._id, roles: "owner" }, { $inc: { businessQuotaVersion: 1 } }, { new: true, session: dbSession });
        if (!user) throw new Error("Owner account not found.");
        const activeCount = await Business.countDocuments({ ownerId: context.user._id, isArchived: false }).session(dbSession);
        const limit = getBusinessLimit(user);
        if (activeCount >= limit) throw new BusinessLimitReached();
        const [business] = await Business.create([{ ownerId: context.user._id, name, websiteUrl, industry, description, kpis }], { session: dbSession });
        businessId = business._id.toString();
      });
    } finally {
      await dbSession.endSession();
    }
    return NextResponse.json({ businessId }, { status: 201 });
  } catch (error) {
    if (error instanceof BusinessLimitReached) return NextResponse.json({ code: "PLAN_LIMIT_REACHED", error: "Your current plan allows " + getBusinessLimit(context.user) + " business" + (getBusinessLimit(context.user) === 1 ? "" : "es") + ". Upgrade your plan to add another." }, { status: 409 });
    return NextResponse.json({ error: "We could not save this business. Please try again." }, { status: 500 });
  }
}
