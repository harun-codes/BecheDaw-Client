"use client";

import {
  useEffect,
  useRef,
  useState
} from "react";

import { usePathname } from "next/navigation";

import {
  AnimatePresence,
  motion,
  MotionConfig
} from "framer-motion";

import {
  Sparkles,
  ShoppingBag,
  ChevronDown
} from "lucide-react";

import AIChatHeader from "./ai-chat-header";
import AIChatInput from "./ai-chat-input";

import AIChatMessage, {
  type ChatMessage
} from "./ai-chat-message";

import AIQuickSuggestions from "./ai-quick-suggestions";
import AITypingIndicator from "./ai-typing-indicator";

const hiddenRoutes = [
  "/dashboard",
  "/login",
  "/register",
  "/checkout",
  "/payment"
];

const getCurrentTime = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });

export default function AIShoppingAssistant() {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [isTyping, setIsTyping] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const launcherRef = useRef<HTMLButtonElement>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const isHidden = hiddenRoutes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    if (!isOpen || isHidden) {
      return;
    }

    const container = messagesContainerRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, isTyping, isOpen, isHidden]);

  useEffect(() => {
    if (!isOpen || isHidden) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isHidden]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleClear = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setMessages([]);
    setIsTyping(false);
  };

  const handleSend = (text: string) => {
    const content = text.trim();

    if (
      !content ||
      content.length > 500 ||
      isTyping ||
      timerRef.current !== null
    ) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      time: getCurrentTime()
    };

    setMessages((previous) => [
      ...previous,
      userMessage
    ]);

    setIsTyping(true);

    timerRef.current = setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "Preview mode — your message was received. Live product search will be connected in the next update.",
        time: getCurrentTime()
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage
      ]);

      setIsTyping(false);

      timerRef.current = null;
    }, 1200);
  };

  if (isHidden) {
    return null;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] flex flex-col items-end gap-4 sm:bottom-6 sm:right-6">
        <AnimatePresence>
          {isOpen && (
            <motion.section
              id="bechedaw-ai-chat"
              role="dialog"
              aria-labelledby="bechedaw-assistant-title"
              initial={{
                opacity: 0,
                y: 24,
                scale: 0.94
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1
              }}
              exit={{
                opacity: 0,
                y: 18,
                scale: 0.96
              }}
              transition={{
                duration: 0.25,
                ease: "easeOut"
              }}
              className="flex h-[620px] max-h-[calc(100dvh-7rem-env(safe-area-inset-bottom))] w-[calc(100vw-2rem)] max-w-[400px] origin-bottom-right flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_24px_80px_rgba(7,94,70,0.20)] dark:border-slate-700 dark:bg-slate-900"
            >
              <AIChatHeader
                onClose={handleClose}
                onClear={handleClear}
              />

              <div
                ref={messagesContainerRef}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f7faf8] px-5 py-5 dark:bg-slate-950"
              >
                {messages.length === 0 && (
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
                      duration: 0.3
                    }}
                  >
                    <div className="flex flex-col items-center pt-2 text-center">
                      <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e8fff2] text-[#075e46] dark:bg-emerald-950 dark:text-emerald-300">
                        <ShoppingBag
                          size={31}
                          strokeWidth={1.7}
                        />

                        <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-[#f7faf8] bg-[#075e46] text-white dark:border-slate-950">
                          <Sparkles size={13} />
                        </div>
                      </div>

                      <h3 className="text-[21px] font-bold tracking-tight text-[#172033] dark:text-white">
                        What can I help you find?
                      </h3>

                      <p className="mt-2 max-w-[290px] text-[13px] leading-5 text-slate-500 dark:text-slate-400">
                        Tell me what you need, your budget
                        and preferred location.
                      </p>

                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e8fff2] px-3 py-1.5 text-[11px] font-medium text-[#075e46] dark:bg-emerald-950 dark:text-emerald-300">
                        <Sparkles size={12} />
                        বাংলা, English & Banglish
                      </div>
                    </div>

                    <AIQuickSuggestions
                      onSelect={handleSend}
                    />
                  </motion.div>
                )}

                <div
                  role="log"
                  aria-live="polite"
                  aria-label="Shopping assistant conversation"
                  className="space-y-4"
                >
                  {messages.map((message) => (
                    <AIChatMessage
                      key={message.id}
                      message={message}
                    />
                  ))}

                  {isTyping && <AITypingIndicator />}
                </div>
              </div>

              <AIChatInput
                onSend={handleSend}
                disabled={isTyping}
              />
            </motion.section>
          )}
        </AnimatePresence>

        <motion.button
          ref={launcherRef}
          type="button"
          aria-label={
            isOpen
              ? "Minimize AI shopping assistant"
              : "Open AI shopping assistant"
          }
          aria-expanded={isOpen}
          aria-controls={
            isOpen ? "bechedaw-ai-chat" : undefined
          }
          onClick={() => setIsOpen((previous) => !previous)}
          whileHover={{
            scale: 1.05
          }}
          whileTap={{
            scale: 0.95
          }}
          className={`relative flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#075e46] text-white shadow-[0_8px_30px_rgba(7,94,70,0.30)] transition-colors hover:bg-[#064b39] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075e46] ${
            isOpen ? "w-14" : "w-14 sm:w-auto sm:px-5"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isOpen ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 45 }}
                transition={{ duration: 0.18 }}
              >
                <ChevronDown size={25} />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2.5"
              >
                <Sparkles size={22} strokeWidth={1.8} />

                <span className="hidden text-sm font-semibold sm:inline">
                  Ask AI
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </MotionConfig>
  );
}