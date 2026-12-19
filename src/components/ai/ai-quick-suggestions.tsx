import {
  ArrowUpRight,
  Laptop,
  Smartphone,
  Sofa,
  Bike
} from "lucide-react";

interface AIQuickSuggestionsProps {
  onSelect: (message: string) => void;
}

const suggestions = [
  {
    title: "Laptops under ৳40,000",
    message: "Show me laptops under 40000 taka",
    icon: Laptop
  },
  {
    title: "Find a smartphone",
    message: "Show me available smartphones",
    icon: Smartphone
  },
  {
    title: "Furniture in Dhaka",
    message: "Show me furniture in Dhaka",
    icon: Sofa
  },
  {
    title: "Explore bicycles",
    message: "Show me available bicycles",
    icon: Bike
  }
];

export default function AIQuickSuggestions({
  onSelect
}: AIQuickSuggestionsProps) {
  return (
    <div className="mt-6">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
        Try asking
      </p>

      <div className="grid grid-cols-1 gap-2">
        {suggestions.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelect(item.message)}
              className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-left transition-all duration-200 hover:border-emerald-300 hover:bg-[#e8fff2] hover:shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-emerald-950"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46] transition-colors group-hover:bg-white dark:bg-emerald-950 dark:text-emerald-300">
                  <Icon size={17} />
                </div>

                <span className="text-[13px] font-medium text-slate-700 dark:text-slate-200">
                  {item.title}
                </span>
              </div>

              <ArrowUpRight
                size={16}
                className="shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#075e46]"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}