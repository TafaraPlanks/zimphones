"use client";
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { getFirebaseClient } from "@zimphones/firebase-client";
import { Button, Input, Label } from "@zimphones/ui";
import { firebaseClientConfig } from "@/lib/firebase-client-config";
export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const email = String(
      new FormData(event.currentTarget).get("email") ?? "",
    ).trim();
    try {
      await sendPasswordResetEmail(
        getFirebaseClient(firebaseClientConfig).auth,
        email,
      );
      setMessage(
        "If an administrator account exists for that email, Firebase has sent reset instructions.",
      );
    } catch {
      setMessage(
        "If an administrator account exists for that email, Firebase has sent reset instructions.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <Label htmlFor="email">Administrator email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-2"
        />
      </div>
      {message && (
        <p className="rounded-xl bg-neutral-100 p-3 text-sm leading-6">
          {message}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Sending…" : "Send reset email"}
      </Button>
    </form>
  );
}
