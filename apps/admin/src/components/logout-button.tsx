"use client";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { LogOut } from "lucide-react";
import { getFirebaseClient } from "@zimphones/firebase-client";
import { Button } from "@zimphones/ui";
import { firebaseClientConfig } from "@/lib/firebase-client-config";
export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/session", { method: "DELETE" });
    await signOut(getFirebaseClient(firebaseClientConfig).auth).catch(
      () => undefined,
    );
    router.replace("/login");
    router.refresh();
  }
  return (
    <Button variant="ghost" size="sm" onClick={logout}>
      <LogOut className="size-4" /> Sign out
    </Button>
  );
}
