import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { dbConnect } from "@/server/db/connection";
import User from "@/server/models/User";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.roleContext !== "admin") {
    return NextResponse.json({ error: "Please sign in with the admin account." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const currentPassword = String(body?.currentPassword || "");
    const email = String(body?.email || "").trim().toLowerCase();
    const newPassword = String(body?.newPassword || "");
    const confirmPassword = String(body?.confirmPassword || "");
    if (!currentPassword) return NextResponse.json({ error: "Enter your current password to confirm this change." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid admin email address." }, { status: 400 });
    if (newPassword && (newPassword.length < 10 || newPassword.length > 128)) return NextResponse.json({ error: "Your new password must be between 10 and 128 characters." }, { status: 400 });
    if (newPassword !== confirmPassword) return NextResponse.json({ error: "The new password and confirmation do not match." }, { status: 400 });

    await dbConnect();
    const user = await User.findById(session.user.id).select("+passwordHash roles email");
    if (!user || !user.roles.includes("admin")) return NextResponse.json({ error: "This account is not an admin account." }, { status: 403 });
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) return NextResponse.json({ error: "Your current password is incorrect." }, { status: 400 });
    if (email !== user.email && await User.exists({ email, _id: { $ne: user._id } })) return NextResponse.json({ error: "That email address is already in use." }, { status: 409 });
    if (email === user.email && !newPassword) return NextResponse.json({ error: "Enter a new email address or password to make a change." }, { status: 400 });

    user.email = email;
    if (newPassword) user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "That email address is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "We could not update admin credentials. Please try again." }, { status: 500 });
  }
}
