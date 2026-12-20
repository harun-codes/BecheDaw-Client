"use client";

import {
  useEffect,
  type Dispatch,
  type SetStateAction
} from "react";

const WISHLIST_EVENT =
  "bechedaw:wishlist-updated";

const WISHLIST_STORAGE_KEY =
  "bechedaw-wishlist-sync";

export function notifyWishlistChange() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new Event(WISHLIST_EVENT)
  );

  try {
    window.localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      `${Date.now()}-${Math.random()}`
    );
  } catch {
    return;
  }
}

export function useWishlistSync(
  setRequestKey: Dispatch<SetStateAction<number>>
) {
  useEffect(() => {
    let timer: number | undefined;

    function refresh() {
      window.clearTimeout(timer);

      timer = window.setTimeout(() => {
        setRequestKey(
          (previous) => previous + 1
        );
      }, 150);
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === WISHLIST_STORAGE_KEY) {
        refresh();
      }
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        refresh();
      }
    }

    function handlePageShow(
      event: PageTransitionEvent
    ) {
      if (event.persisted) {
        refresh();
      }
    }

    window.addEventListener(
      WISHLIST_EVENT,
      refresh
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    window.addEventListener(
      "pageshow",
      handlePageShow
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      window.clearTimeout(timer);

      window.removeEventListener(
        WISHLIST_EVENT,
        refresh
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );

      window.removeEventListener(
        "pageshow",
        handlePageShow
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [setRequestKey]);
}