"use client";
import { useEffect } from "react";
import { Button } from "@zimphones/ui";
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin page error", error.digest ?? "unknown");
  }, [error]);
  return (
    <div className="container-admin py-24 text-center">
      <h1 className="text-4xl font-bold">Admin page error</h1>
      <p className="mt-4 text-neutral-600">
        The operation could not be displayed safely. Try again.
      </p>
      <Button onClick={reset} className="mt-7">
        Try again
      </Button>
    </div>
  );
}
