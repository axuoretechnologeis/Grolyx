import mongoose, { Schema, type InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    roles: { type: [{ type: String, enum: ["owner", "head", "admin"] }], default: ["owner"] },
    plan: { type: String, enum: ["free", "growth", "portfolio"], default: "free" },
    billingStatus: { type: String, enum: ["none", "created", "authenticated", "active", "pending", "halted", "paused", "cancelled", "completed", "expired"], default: "none" },
    razorpaySubscriptionId: { type: String, default: null, index: true },
    razorpayPlanId: { type: String, default: null },
    billingCurrentEnd: { type: Date, default: null },
    billingAuthExpiresAt: { type: Date, default: null },
    billingCancelAtPeriodEnd: { type: Boolean, default: false },
    billingLastEventAt: { type: Date, default: null },
    businessQuotaVersion: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export type UserRecord = InferSchemaType<typeof UserSchema>;
export default mongoose.models.User || mongoose.model("User", UserSchema);
