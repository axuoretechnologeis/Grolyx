import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, KeyRound } from "lucide-react";
import { AdminCredentialsForm } from "@/features/admin/admin-credentials-form";
import { requireRoleContext } from "@/server/auth/session";
import { dbConnect } from "@/server/db/connection";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await dbConnect();
  const context = await requireRoleContext("admin");
  if (!context) redirect("/login");

  return <main className="min-h-dvh bg-background px-4 py-8 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-3xl">
      <Link href="/admin" className="inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft size={15} /> Back to admin dashboard</Link>
      <section className="dashboard-hero mt-4 rounded-[28px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#d9c984] bg-[#f4efd9] text-[#a77e1b]"><KeyRound size={20} /></div><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Admin account</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Change login credentials</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Update the email address or password saved for your admin account. You’ll need to sign in again after saving.</p></div></div>
      </section>
      <section className="dashboard-surface mt-6 rounded-2xl p-5 sm:p-7">
        <AdminCredentialsForm email={context.user.email} />
      </section>
    </div>
  </main>;
}
