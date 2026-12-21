"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LoaderCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminCredentialsForm({ email }: { email: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/credentials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: String(form.get("currentPassword") || ""),
          email: String(form.get("email") || ""),
          newPassword: String(form.get("newPassword") || ""),
          confirmPassword: String(form.get("confirmPassword") || ""),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update admin credentials.");
      await signOut({ redirectTo: "/login?credentialsUpdated=1" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not update admin credentials.");
      setLoading(false);
    }
  }

  return <form onSubmit={submit} className="space-y-5">
    <div><Label htmlFor="email">Admin email</Label><Input id="email" name="email" type="email" defaultValue={email} autoComplete="email" required /><p className="mt-1.5 text-xs text-muted-foreground">This email and your password are stored securely in the Grolyx database.</p></div>
    <div><Label htmlFor="currentPassword">Current password</Label><Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" minLength={10} required /></div>
    <div><Label htmlFor="newPassword">New password <span className="font-normal text-muted-foreground">(leave blank to keep the current password)</span></Label><Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} /><p className="mt-1.5 text-xs text-muted-foreground">Use 10–128 characters. The password is stored as a one-way hash.</p></div>
    <div><Label htmlFor="confirmPassword">Confirm new password</Label><Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} /></div>
    {error && <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">{error}</p>}
    <Button type="submit" disabled={loading}>{loading ? <><LoaderCircle size={16} className="animate-spin" /> Saving…</> : <><Save size={16} /> Save credentials</>}</Button>
  </form>;
}
