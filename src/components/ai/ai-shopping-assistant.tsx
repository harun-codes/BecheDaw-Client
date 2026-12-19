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
  ChevronDown,
  Plus,
  History,
  MessageSquare,
  X,
  ArrowUpRight
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

import {
  getAIRecommendations,
  AssistantError
} from "@/lib/ai-assistant";

import {
  readChats,
  saveChats,
  addTurn,
  type Chat,
  type Turn
} from "@/lib/ai-chat-history";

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

const createId = () => crypto.randomUUID();

interface AssistantWindowProps {
  storageKey: string;
}

interface FollowUpSuggestion {
  label: string;
  message: string;
}

const getFollowUpSuggestions = (
  lastTurn?: Turn
): FollowUpSuggestion[] => {
  if (!lastTurn) {
    return [];
  }

  const {
    filters,
    language
  } = lastTurn.reply.data;

  const isBangla = language === "bn";

  const suggestions: FollowUpSuggestion[] = [];

  if (filters.location) {
    suggestions.push({
      label: isBangla
        ? "সব লোকেশন"
        : "All locations",
      message: isBangla
        ? "আগের পণ্যটি সব লোকেশনে দেখাও"
        : "Show the same product in all locations"
    });
  } else {
    suggestions.push({
      label: isBangla
        ? "শুধু ঢাকা"
        : "Only in Dhaka",
      message: isBangla
        ? "শুধু ঢাকার মধ্যে দেখাও"
        : "Only in Dhaka"
    });
  }

  if (
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  ) {
    suggestions.push({
      label: isBangla
        ? "বাজেট বাদ দিন"
        : "Any budget",
      message: isBangla
        ? "আগের পণ্যের বাজেটের সীমা বাদ দাও"
        : "Remove the budget restriction for the same product"
    });
  } else {
    suggestions.push({
      label: isBangla
        ? "৳৪০,০০০ এর মধ্যে"
        : "Under ৳40,000",
      message: isBangla
        ? "৪০ হাজার টাকার মধ্যে দেখাও"
        : "Show the same product under 40000 taka"
    });
  }

  return suggestions;
};

function AssistantWindow({
  storageKey
}: AssistantWindowProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [showHistory, setShowHistory] = useState(false);

  const [chats, setChats] = useState<Chat[]>(() =>
    typeof window === "undefined"
      ? []
      : readChats(storageKey)
  );

  const [activeChatId, setActiveChatId] = useState<
    string | null
  >(() => chats[0]?.id ?? null);

  const [isTyping, setIsTyping] = useState(false);

  const [pendingMessage, setPendingMessage] =
    useState<ChatMessage | null>(null);

  const [errorMessage, setErrorMessage] =
    useState<ChatMessage | null>(null);

  const [storageWarning, setStorageWarning] =
    useState(false);

  const messagesContainerRef =
    useRef<HTMLDivElement>(null);

  const latestMessageRef =
    useRef<HTMLDivElement>(null);

  const launcherRef =
    useRef<HTMLButtonElement>(null);

  const requestRef =
    useRef<AbortController | null>(null);

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  const turns = activeChat?.turns ?? [];

  const lastTurn = turns[turns.length - 1];

  const suggestions =
    getFollowUpSuggestions(lastTurn);

  const hasConversation =
    turns.length > 0 ||
    pendingMessage !== null ||
    errorMessage !== null;

  useEffect(() => {
    if (!isOpen || showHistory) {
      return;
    }

    const container = messagesContainerRef.current;

    const latest = latestMessageRef.current;

    if (!container) {
      return;
    }

    if (
      latest &&
      lastTurn?.reply.data.products.length &&
      !isTyping &&
      !errorMessage
    ) {
      const containerRect =
        container.getBoundingClientRect();

      const messageRect =
        latest.getBoundingClientRect();

      container.scrollTo({
        top:
          container.scrollTop +
          messageRect.top -
          containerRect.top -
          12,
        behavior: "smooth"
      });

      return;
    }

    container.scrollTo({
      top: hasConversation
        ? container.scrollHeight
        : 0,
      behavior: "smooth"
    });
  }, [
    isOpen,
    showHistory,
    lastTurn,
    isTyping,
    errorMessage,
    pendingMessage,
    hasConversation
  ]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        if (showHistory) {
          setShowHistory(false);
          return;
        }

        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen, showHistory]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);

  const updateChats = (next: Chat[]) => {
    setChats(next);

    const saved = saveChats(storageKey, next);

    setStorageWarning(!saved);
  };

  const cancelRequest = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    setIsTyping(false);
    setPendingMessage(null);
    setErrorMessage(null);
  };

  const handleClose = () => {
    setIsOpen(false);
    setShowHistory(false);
    launcherRef.current?.focus();
  };

  const handleNewChat = () => {
    cancelRequest();

    setActiveChatId(null);
    setShowHistory(false);
  };

  const handleClear = () => {
    if (!hasConversation) {
      return;
    }

    const confirmed = window.confirm(
      "Delete this conversation and its search history?"
    );

    if (!confirmed) {
      return;
    }

    cancelRequest();

    const remaining = chats.filter(
      (chat) => chat.id !== activeChatId
    );

    updateChats(remaining);

    setActiveChatId(null);
    setShowHistory(false);
  };

  const handleClearAll = () => {
    if (!chats.length) {
      return;
    }

    const confirmed = window.confirm(
      "Delete all saved conversations from this tab?"
    );

    if (!confirmed) {
      return;
    }

    cancelRequest();

    updateChats([]);

    setActiveChatId(null);
    setShowHistory(false);
  };

  const handleSelectChat = (id: string) => {
    cancelRequest();

    const selected = chats.find(
      (chat) => chat.id === id
    );

    if (!selected) {
      return;
    }

    updateChats([
      selected,
      ...chats.filter((chat) => chat.id !== id)
    ]);

    setActiveChatId(id);
    setShowHistory(false);
  };

  const handleSend = async (text: string) => {
    const content = text.trim();

    if (
      !content ||
      content.length > 500 ||
      requestRef.current
    ) {
      return;
    }

    const chatId = activeChatId ?? createId();

    const controller = new AbortController();

    requestRef.current = controller;

    const questionTime = getCurrentTime();

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content,
      time: questionTime
    };

    setPendingMessage(userMessage);
    setErrorMessage(null);
    setIsTyping(true);
    setShowHistory(false);

    let timedOut = false;

    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 25000);

    try {
      const previousFilters =
        lastTurn?.reply.data.filters;

      const result = await getAIRecommendations(
        content,
        controller.signal,
        previousFilters
      );

      if (requestRef.current !== controller) {
        return;
      }

      const turn: Turn = {
        id: createId(),
        question: content,
        time: questionTime,
        reply: result
      };

      const nextChats = addTurn(
        chats,
        chatId,
        turn
      );

      updateChats(nextChats);

      setActiveChatId(chatId);
      setPendingMessage(null);
      setErrorMessage(null);
    } catch (error) {
      if (requestRef.current !== controller) {
        return;
      }

      if (
        controller.signal.aborted &&
        !timedOut
      ) {
        return;
      }

      const isBangla =
        /[\u0980-\u09FF]/.test(content);

      const contentText = timedOut
        ? isBangla
          ? "সময় বেশি লাগছে। আবার চেষ্টা করুন।"
          : "The search took too long. Please try again."
        : error instanceof AssistantError
          ? error.message
          : isBangla
            ? "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।"
            : "Unable to connect to the shopping assistant.";

      const retryable =
        !(error instanceof AssistantError) ||
        error.retryable;

      setErrorMessage({
        id: createId(),
        role: "assistant",
        content: contentText,
        time: getCurrentTime(),
        isError: true,
        ...(retryable
          ? { retryMessage: content }
          : {})
      });
    } finally {
      window.clearTimeout(timeout);

      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsTyping(false);
      }
    }
  };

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
              className="flex h-[680px] max-h-[calc(100dvh-7rem-env(safe-area-inset-bottom))] w-[calc(100vw-2rem)] max-w-[420px] origin-bottom-right flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(7,94,70,0.20)]"
            >
              <AIChatHeader
                onClose={handleClose}
                onClear={handleClear}
              />

              <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-2.5">
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#e8fff2] px-3 py-2 text-xs font-semibold text-[#075e46] transition-colors hover:bg-emerald-100"
                >
                  <Plus size={15} />
                  New chat
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setShowHistory(
                      (previous) => !previous
                    )
                  }
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  {showHistory ? (
                    <X size={15} />
                  ) : (
                    <History size={15} />
                  )}

                  {showHistory
                    ? "Back to chat"
                    : `History (${chats.length})`}
                </button>
              </div>

              {storageWarning && (
                <div className="bg-amber-50 px-4 py-2 text-xs text-amber-700">
                  Chat history could not be saved
                  on this device.
                </div>
              )}

              {showHistory ? (
                <div className="min-h-0 flex-1 overflow-y-auto bg-[#f7faf8] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#172033]">
                      Recent conversations
                    </h3>

                    {chats.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  {chats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                      <div className="mb-4 rounded-2xl bg-[#e8fff2] p-4 text-[#075e46]">
                        <History size={26} />
                      </div>

                      <p className="text-sm font-semibold text-slate-700">
                        No conversations yet
                      </p>

                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        Start a conversation to see
                        your recent searches here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {chats.map((chat) => (
                        <button
                          key={chat.id}
                          type="button"
                          onClick={() =>
                            handleSelectChat(chat.id)
                          }
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-all hover:border-emerald-300 ${
                            activeChatId === chat.id
                              ? "border-emerald-300 bg-[#e8fff2]"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#075e46]">
                            <MessageSquare size={18} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#172033]">
                              {chat.turns[0]?.question}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {chat.turns.length}{" "}
                              {chat.turns.length === 1
                                ? "question"
                                : "questions"}
                            </p>
                          </div>

                          <ArrowUpRight
                            size={17}
                            className="shrink-0 text-slate-400"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="mt-5 text-center text-[11px] leading-5 text-slate-500">
                    Recent conversations are saved
                    in this browser tab.
                    Prices and availability may change.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    ref={messagesContainerRef}
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f7faf8] px-4 py-5 sm:px-5"
                  >
                    {!hasConversation && (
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
                        <div className="flex flex-col items-center pt-1 text-center">
                          <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e8fff2] text-[#075e46]">
                            <ShoppingBag
                              size={31}
                              strokeWidth={1.7}
                            />

                            <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-[#f7faf8] bg-[#075e46] text-white">
                              <Sparkles size={13} />
                            </div>
                          </div>

                          <h3 className="text-[21px] font-bold tracking-tight text-[#172033]">
                            What can I help you find?
                          </h3>

                          <p className="mt-2 max-w-[290px] text-[13px] leading-5 text-slate-500">
                            Tell me your budget,
                            preferred location and
                            what you are looking for.
                          </p>

                          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e8fff2] px-3 py-1.5 text-[11px] font-medium text-[#075e46]">
                            <Sparkles size={12} />
                            বাংলা, English & Banglish
                          </div>
                        </div>

                        <AIQuickSuggestions
                          onSelect={(message) =>
                            void handleSend(message)
                          }
                        />
                      </motion.div>
                    )}

                    <div
                      role="log"
                      aria-live="polite"
                      aria-label="Shopping assistant conversation"
                      className="space-y-5"
                    >
                      {turns.map((turn, index) => (
                        <div
                          key={turn.id}
                          className="space-y-4"
                        >
                          <AIChatMessage
                            message={{
                              id: `${turn.id}-user`,
                              role: "user",
                              content: turn.question,
                              time: turn.time
                            }}
                            onRetry={() => {}}
                            onNavigate={handleClose}
                            disabled={isTyping}
                          />

                          <div
                            ref={
                              index ===
                              turns.length - 1
                                ? latestMessageRef
                                : undefined
                            }
                          >
                            <AIChatMessage
                              message={{
                                id: `${turn.id}-assistant`,
                                role: "assistant",
                                content:
                                  turn.reply.message,
                                time: turn.time,
                                products:
                                  turn.reply.data.products,
                                noResults:
                                  turn.reply.data
                                    .products.length === 0
                              }}
                              onRetry={() => {}}
                              onNavigate={handleClose}
                              disabled={isTyping}
                            />
                          </div>
                        </div>
                      ))}

                      {pendingMessage && (
                        <AIChatMessage
                          message={pendingMessage}
                          onRetry={() => {}}
                          onNavigate={handleClose}
                          disabled={isTyping}
                        />
                      )}

                      {isTyping && (
                        <AITypingIndicator />
                      )}

                      {errorMessage && (
                        <AIChatMessage
                          message={errorMessage}
                          onRetry={(message) =>
                            void handleSend(message)
                          }
                          onNavigate={handleClose}
                          disabled={isTyping}
                        />
                      )}
                    </div>

                    {lastTurn &&
                      !isTyping &&
                      !errorMessage && (
                        <div className="mt-5">
                          <p className="mb-2 text-[11px] font-medium text-slate-500">
                            {lastTurn.reply.data
                              .language === "bn"
                              ? "আরও খুঁজে দেখুন"
                              : "Refine your search"}
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {suggestions.map(
                              (suggestion) => (
                                <button
                                  key={suggestion.label}
                                  type="button"
                                  onClick={() =>
                                    void handleSend(
                                      suggestion.message
                                    )
                                  }
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-[#075e46] transition-colors hover:bg-[#e8fff2]"
                                >
                                  {suggestion.label}

                                  <ArrowUpRight
                                    size={12}
                                  />
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </div>

                  <AIChatInput
                    key={activeChatId ?? "new-chat"}
                    onSend={(message) =>
                      void handleSend(message)
                    }
                    disabled={isTyping}
                  />
                </>
              )}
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
            isOpen
              ? "bechedaw-ai-chat"
              : undefined
          }
          onClick={() =>
            setIsOpen((previous) => !previous)
          }
          whileHover={{
            scale: 1.05
          }}
          whileTap={{
            scale: 0.95
          }}
          className={`relative flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#075e46] text-white shadow-[0_8px_30px_rgba(7,94,70,0.30)] transition-colors hover:bg-[#064b39] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075e46] ${
            isOpen
              ? "w-14"
              : "w-14 sm:w-auto sm:px-5"
          }`}
        >
          <AnimatePresence
            mode="wait"
            initial={false}
          >
            {isOpen ? (
              <motion.span
                key="close"
                initial={{
                  opacity: 0,
                  rotate: -45
                }}
                animate={{
                  opacity: 1,
                  rotate: 0
                }}
                exit={{
                  opacity: 0,
                  rotate: 45
                }}
                transition={{
                  duration: 0.18
                }}
              >
                <ChevronDown size={25} />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{
                  opacity: 0,
                  scale: 0.85
                }}
                animate={{
                  opacity: 1,
                  scale: 1
                }}
                exit={{
                  opacity: 0,
                  scale: 0.85
                }}
                transition={{
                  duration: 0.18
                }}
                className="flex items-center gap-2.5"
              >
                <Sparkles
                  size={22}
                  strokeWidth={1.8}
                />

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

export default function AIShoppingAssistant() {
  const pathname = usePathname();

  const {
    data: session,
    isPending
  } = authClient.useSession();

  const isHidden = hiddenRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );

  if (isHidden || isPending) {
    return null;
  }

  const userId = session?.user?.id;

  const storageKey = userId
    ? `bechedaw-ai-v1-user-${userId}`
    : "bechedaw-ai-v1-guest";

  return (
    <AssistantWindow
      key={storageKey}
      storageKey={storageKey}
    />
  );
}