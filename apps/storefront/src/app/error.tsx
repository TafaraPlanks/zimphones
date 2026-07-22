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
    console.error("Storefront page error", error.digest ?? "unknown");
  }, [error]);
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-4xl font-bold">Something went wrong</h1>
      <p className="mx-auto mt-4 max-w-lg text-neutral-600">
        The page could not be loaded safely. Try again, or contact ZimPhones if
        the problem continues.
      </p>
      <Button onClick={reset} className="mt-7">
        Try again
      </Button>
    </div>
  );
}
