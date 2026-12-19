import Skeleton from "@/components/shared/skeleton";

export default function ListingDetailsLoading() {
  return (
    <section
      role="status"
      aria-label="Loading product details"
      className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <Skeleton className="mb-8 h-5 w-52" />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0">
          <Skeleton className="aspect-square w-full rounded-3xl" />

          <div className="mt-4 grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <Skeleton
                  key={index}
                  className="aspect-square w-full"
                />
              )
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <Skeleton className="h-7 w-28" />

          <Skeleton className="h-10 w-full" />

          <Skeleton className="h-10 w-3/4" />

          <Skeleton className="h-12 w-44" />

          <Skeleton className="h-5 w-48" />

          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 shrink-0 rounded-full" />

              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>

          <Skeleton className="h-14 w-full" />

          <Skeleton className="h-14 w-full" />
        </div>
      </div>
    </section>
  );
}