import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
}

interface AIChatMessageProps {
  message: ChatMessage;
}

export default function AIChatMessage({
  message
}: AIChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex items-end gap-2.5 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="mb-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46] dark:bg-emerald-950 dark:text-emerald-300">
          <Sparkles size={16} />
        </div>
      )}

      <div
        className={`flex max-w-[83%] flex-col ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-3 text-[14px] leading-6 ${
            isUser
              ? "rounded-br-md bg-[#075e46] text-white"
              : "rounded-bl-md border border-slate-200/80 bg-white text-[#172033] shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          }`}
        >
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {message.content}
          </p>
        </div>

        <span className="mt-1 px-1 text-[10px] text-slate-500 dark:text-slate-400">
          {message.time}
        </span>
      </div>
    </motion.div>
  );
}