import Skeleton from "@/components/shared/skeleton";

export default function ListingsLoading() {
  return (
    <section
      role="status"
      aria-label="Loading listings"
      className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-8 space-y-4">
        <Skeleton className="h-10 w-56" />

        <Skeleton className="h-5 w-full max-w-md" />
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row">
        <Skeleton className="h-12 flex-1" />

        <Skeleton className="h-12 w-full sm:w-40" />

        <Skeleton className="h-12 w-full sm:w-40" />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />

            <div className="space-y-4 p-5">
              <Skeleton className="h-5 w-24" />

              <Skeleton className="h-6 w-full" />

              <Skeleton className="h-6 w-3/4" />

              <Skeleton className="h-8 w-32" />

              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>

              <Skeleton className="h-11 w-full" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}