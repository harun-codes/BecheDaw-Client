import { motion } from "framer-motion";

import {
  Sparkles,
  RotateCcw,
  AlertCircle,
  SearchX
} from "lucide-react";

import AIProductCard from "./ai-product-card";

import type { AIProduct } from "@/lib/ai-assistant";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
  products?: AIProduct[];
  isError?: boolean;
  noResults?: boolean;
  retryMessage?: string;
}

interface AIChatMessageProps {
  message: ChatMessage;
  onRetry: (message: string) => void;
  onNavigate: () => void;
  disabled: boolean;
}

export default function AIChatMessage({
  message,
  onRetry,
  onNavigate,
  disabled
}: AIChatMessageProps) {
  const isUser = message.role === "user";

  const products = message.products ?? [];

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 10
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      transition={{
        duration: 0.2
      }}
      className="space-y-3"
    >
      <div
        className={`flex items-start gap-2.5 ${
          isUser ? "justify-end" : "justify-start"
        }`}
      >
        {!isUser && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              message.isError
                ? "bg-red-50 text-red-600"
                : "bg-[#e8fff2] text-[#075e46]"
            }`}
          >
            {message.isError ? (
              <AlertCircle size={16} />
            ) : message.noResults ? (
              <SearchX size={16} />
            ) : (
              <Sparkles size={16} />
            )}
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
                : message.isError
                  ? "rounded-bl-md border border-red-100 bg-red-50 text-red-700"
                  : "rounded-bl-md border border-slate-200/80 bg-white text-[#172033] shadow-sm"
            }`}
          >
            <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
              {message.content}
            </p>

            {message.isError && message.retryMessage && (
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onRetry(message.retryMessage ?? "")
                }
                className="mt-3 flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw size={13} />
                Try again
              </button>
            )}
          </div>

          <span className="mt-1 px-1 text-[10px] text-slate-500">
            {message.time}
          </span>
        </div>
      </div>

      {!isUser && products.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-200" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              {products.length} matching{" "}
              {products.length === 1 ? "listing" : "listings"}
            </span>

            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {products.map((product) => (
            <AIProductCard
              key={product._id}
              product={product}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}