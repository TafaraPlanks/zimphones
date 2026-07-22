"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { LockKeyhole } from "lucide-react";
import { getFirebaseClient } from "@zimphones/firebase-client";
import { Button, Input, Label } from "@zimphones/ui";
import { firebaseClientConfig } from "@/lib/firebase-client-config";

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      const auth = getFirebaseClient(firebaseClientConfig).auth;
      const credential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!response.ok) {
        await signOut(auth);
        const result = (await response.json()) as { message?: string };
        throw new Error(result.message ?? "Access denied.");
      }
      const next = search.get("next");
      router.replace(next?.startsWith("/") ? next : "/");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message === "Access denied."
          ? cause.message
          : "Email, password or administrator access could not be verified.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-2"
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2"
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        <LockKeyhole className="size-4" />
        {loading ? "Verifying…" : "Sign in securely"}
      </Button>
    </form>
  );
}
