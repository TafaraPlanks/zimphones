"use client";
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { getFirebaseClient } from "@zimphones/firebase-client";
import { Button } from "@zimphones/ui";
import { firebaseClientConfig } from "@/lib/firebase-client-config";
export function AccountActions({ email }: { email?: string }) {
  const [message, setMessage] = useState<string | null>(null);
  async function reset() {
    if (!email) return;
    try {
      await sendPasswordResetEmail(
        getFirebaseClient(firebaseClientConfig).auth,
        email,
      );
      setMessage("Password reset email sent.");
    } catch {
      setMessage(
        "The reset email could not be sent from this browser session. Use the Forgot password page after signing out.",
      );
    }
  }
  return (
    <div>
      <Button
        type="button"
        variant="outline"
        onClick={() => void reset()}
        disabled={!email}
      >
        Send password reset email
      </Button>
      {message && <p className="mt-3 text-sm text-neutral-600">{message}</p>}
    </div>
  );
}
