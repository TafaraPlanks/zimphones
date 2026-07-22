import * as React from "react";
import { cn } from "../lib/cn";
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-neutral-200 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}
