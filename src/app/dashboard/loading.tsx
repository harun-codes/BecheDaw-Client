import Skeleton from "@/components/shared/skeleton";

export default function DashboardLoading() {
  return (
    <section
      role="status"
      aria-label="Loading dashboard"
      className="mx-auto min-h-[75vh] w-full max-w-[1600px] space-y-8 p-4 sm:p-6 lg:p-8"
    >
      <div className="space-y-3">
        <Skeleton className="h-9 w-52" />

        <Skeleton className="h-5 w-full max-w-sm" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-24" />

                <Skeleton className="h-11 w-11" />
              </div>

              <Skeleton className="h-9 w-28" />

              <Skeleton className="h-4 w-36" />
            </div>
          )
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <Skeleton className="mb-6 h-7 w-44" />

          <Skeleton className="h-64 w-full" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Skeleton className="mb-6 h-7 w-40" />

          <Skeleton className="mx-auto h-52 w-full max-w-52 rounded-full" />
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-7 w-44" />

        {Array.from({ length: 5 }).map(
          (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4"
            >
              <Skeleton className="h-11 w-11 shrink-0 rounded-full" />

              <Skeleton className="h-5 flex-1" />

              <Skeleton className="hidden h-5 w-28 sm:block" />

              <Skeleton className="h-7 w-20" />
            </div>
          )
        )}
      </div>
    </section>
  );
}