import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { AcceptInviteForm } from "@/app/invite/accept/accept-form";

export default async function AcceptInvitePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden="true" className="hero-wash absolute inset-0" />
      <div className="dashboard-surface relative w-full max-w-lg rounded-[28px] p-6 sm:p-10">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={15} /> Grolyx home</Link>
        <Image src="/grolyx-header-logo.png?v=5d7a229" alt="Grolyx" width={183} height={51} className="mb-7 h-12 w-[146px] object-cover object-top" priority />
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">You’re invited</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Accept your appointment</h1>
        <p className="mb-8 mt-3 leading-6 text-muted-foreground">Join the business workspace and share the daily picture with your team.</p>
        {token ? <AcceptInviteForm token={token} /> : <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">This invitation link is missing its token.</p>}
      </div>
    </main>
  );
}
