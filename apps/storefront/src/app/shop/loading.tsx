import { Skeleton } from "@zimphones/ui";
export default function Loading() {
  return (
    <div className="container-page py-14">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="mt-5 h-28 w-full" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-neutral-200 bg-white p-4"
          >
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="mt-4 h-5 w-3/4" />
            <Skeleton className="mt-3 h-4 w-1/2" />
            <Skeleton className="mt-5 h-11 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
