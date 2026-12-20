"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import {
  Bell,
  BellOff,
  CheckCheck,
  CircleCheck,
  CircleX,
  CreditCard,
  LoaderCircle,
  Package,
  ShoppingBag,
  X
} from "lucide-react";

import {
  getNotifications,
  readNotification,
  readAllNotifications,
  type AppNotification
} from "@/lib/notifications";

import { showToast } from "@/lib/toast";
import { useAuth } from "@/components/providers/auth-provider";

function NotificationIcon({
  type
}: {
  type: AppNotification["type"];
}) {
  if (
    type === "listing-rejected" ||
    type === "seller-rejected"
  ) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <CircleX className="h-5 w-5" />
      </div>
    );
  }

  if (type === "payment-success") {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <CreditCard className="h-5 w-5" />
      </div>
    );
  }

  if (type === "new-order") {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
        <ShoppingBag className="h-5 w-5" />
      </div>
    );
  }

  if (type === "order-status") {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
        <Package className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
      <CircleCheck className="h-5 w-5" />
    </div>
  );
}

function NotificationInbox() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const [items, setItems] = useState<
    AppNotification[]
  >([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const requestRef = useRef<AbortController | null>(
    null
  );

  const loadNotifications = useCallback(async () => {
    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    try {
      const result = await getNotifications(
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      setItems(result.data.items);
      setUnreadCount(result.data.unreadCount);
      setFailed(false);
    } catch {
      if (!controller.signal.aborted) {
        setFailed(true);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => {
      void loadNotifications();
    }, 0);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadNotifications();
      }
    }, 30000);

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        void loadNotifications();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      requestRef.current?.abort();

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [loadNotifications]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutside(event: PointerEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(
          event.target as Node
        )
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [open]);

  async function handleRead(
    item: AppNotification
  ) {
    if (item.read || busy) {
      return;
    }

    setBusy(true);

    try {
      await readNotification(item._id);
      await loadNotifications();
    } catch {
      showToast.error(
        "Unable to mark notification as read."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleReadAll() {
    if (busy || !unreadCount) {
      return;
    }

    setBusy(true);

    try {
      await readAllNotifications();
      await loadNotifications();

      showToast.success(
        "All notifications marked as read."
      );
    } catch {
      showToast.error(
        "Unable to update notifications."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            void loadNotifications();
          }

          setOpen(!open);
        }}
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-[#075e46]"
      >
        <Bell className="h-5 w-5" />

        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifications"
          className="fixed top-20 right-3 left-3 z-[100] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-3 sm:w-[390px]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Notifications
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>
            </div>

            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[55dvh] overflow-y-auto overscroll-contain">
            {loading ? (
              <div className="flex justify-center py-12">
                <LoaderCircle className="h-7 w-7 animate-spin text-[#075e46]" />
              </div>
            ) : failed ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-slate-500">
                  Unable to load notifications.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    void loadNotifications()
                  }
                  className="mt-3 cursor-pointer text-sm font-semibold text-[#075e46]"
                >
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50">
                  <BellOff className="h-7 w-7 text-[#075e46]" />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  You&apos;re all caught up!
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Your updates will appear here.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  disabled={busy || item.read}
                  onClick={() => void handleRead(item)}
                  className={`flex w-full items-start gap-3 border-b border-slate-100 px-5 py-4 text-left transition-colors ${
                    item.read
                      ? "bg-white"
                      : "cursor-pointer bg-emerald-50/60 hover:bg-emerald-100/60"
                  }`}
                >
                  <NotificationIcon
                    type={item.type}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold break-words text-slate-900">
                        {item.title}
                      </h3>

                      {!item.read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 break-words text-slate-600">
                      {item.message}
                    </p>

                    <p className="mt-2 text-[11px] text-slate-400">
                      {new Date(
                        item.createdAt
                      ).toLocaleString("en-BD", {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit"
                      })}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleReadAll()}
            disabled={busy || unreadCount === 0}
            className="flex w-full cursor-pointer items-center justify-center gap-2 border-t border-slate-100 px-4 py-4 text-sm font-semibold text-[#075e46] transition-colors hover:bg-emerald-50 disabled:cursor-default disabled:opacity-50"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        </section>
      )}
    </div>
  );
}

export default function NotificationBell() {
  const { data, isPending, error } = useAuth();

  if (isPending || error || !data?.user?.id) {
    return null;
  }

  return <NotificationInbox key={data.user.id} />;
}