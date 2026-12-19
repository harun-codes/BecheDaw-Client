import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function AITypingIndicator() {
  return (
    <div
      className="flex items-center gap-2.5"
      role="status"
      aria-label="Assistant is typing"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46] dark:bg-emerald-950 dark:text-emerald-300">
        <Sparkles size={16} />
      </div>

      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            animate={{
              y: [0, -5, 0],
              opacity: [0.4, 1, 0.4]
            }}
            transition={{
              duration: 0.85,
              repeat: Infinity,
              delay: index * 0.15,
              ease: "easeInOut"
            }}
            className="h-2 w-2 rounded-full bg-[#075e46] dark:bg-emerald-400"
          />
        ))}
      </div>
    </div>
  );
}