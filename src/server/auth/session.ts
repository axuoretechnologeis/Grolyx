import { auth } from "@/auth";
import { dbConnect } from "@/server/db/connection";
import User from "@/server/models/User";

export async function requireRoleContext(role: "owner" | "head" | "admin") {
  const session = await auth();
  if (!session?.user?.id || session.user.roleContext !== role) return null;
  await dbConnect();
  const user = await User.findById(session.user.id).select("roles email fullName");
  if (!user || !user.roles.includes(role)) return null;
  return { session, user };
}
