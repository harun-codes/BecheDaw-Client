import { ShoppingBag } from "lucide-react";

export default function Loading() {
  return (
    <section
      role="status"
      aria-label="Loading Bechedaw"
      className="flex min-h-[70vh] items-center justify-center bg-[#f7faf8] px-5"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />

          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#075e46] motion-safe:animate-spin" />

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#075e46] text-white shadow-lg">
            <ShoppingBag
              size={30}
              strokeWidth={1.7}
            />
          </div>
        </div>

        <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-[#172033]">
          Bechedaw
          <span className="text-[#075e46]">
            .com
          </span>
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Getting things ready for you...
        </p>

        <div className="mt-5 flex gap-2">
          {[0, 1, 2].map((item) => (
            <span
              key={item}
              style={{
                animationDelay: `${item * 150}ms`
              }}
              className="h-2 w-2 rounded-full bg-[#075e46] motion-safe:animate-bounce"
            />
          ))}
        </div>
      </div>
    </section>
  );
}