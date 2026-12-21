import { randomBytes, timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/server/db/connection";
import User from "@/server/models/User";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        roleContext: { label: "Sign in as", type: "text" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        const requestedRole = credentials?.roleContext;
        if (!email || !password) return null;

        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (adminEmail && email === adminEmail) {
          if (!adminPassword) return null;
          const suppliedPassword = Buffer.from(password);
          const configuredPassword = Buffer.from(adminPassword);
          if (suppliedPassword.length !== configuredPassword.length || !timingSafeEqual(suppliedPassword, configuredPassword)) return null;
          await dbConnect();
          let admin = await User.findOne({ email });
          if (!admin) {
            admin = await User.create({
              fullName: "Grolyx Admin",
              email,
              passwordHash: await bcrypt.hash(randomBytes(48).toString("hex"), 12),
              roles: ["admin"],
            });
          } else if (!admin.roles.includes("admin")) {
            admin.roles.push("admin");
            await admin.save();
          }
          return {
            id: admin._id.toString(),
            name: admin.fullName,
            email: admin.email,
            roleContext: "admin",
          };
        }

        await dbConnect();
        const user = await User.findOne({ email }).select("+passwordHash");
        if (!user) return null;
        if (!(await bcrypt.compare(password, user.passwordHash))) return null;
        const roleContext = requestedRole === "head" ? "head" : "owner";
        if (!user.roles.includes(roleContext)) return null;
        return {
          id: user._id.toString(),
          name: user.fullName,
          email: user.email,
          roleContext,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.roleContext) token.roleContext = user.roleContext;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.roleContext = token.roleContext === "admin" ? "admin" : token.roleContext === "head" ? "head" : "owner";
      }
      return session;
    },
  },
});
