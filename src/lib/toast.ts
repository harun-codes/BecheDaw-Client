"use client";

import { toast } from "sonner";

export const showToast = {
  success(message: string, description?: string) {
    return toast.success(message, {
      description,
      duration: 3500
    });
  },

  error(message: string, description?: string) {
    return toast.error(message, {
      description,
      duration: 5000
    });
  },

  info(message: string, description?: string) {
    return toast.info(message, {
      description,
      duration: 4000
    });
  },

  warning(message: string, description?: string) {
    return toast.warning(message, {
      description,
      duration: 4500
    });
  },

  loading(message: string) {
    return toast.loading(message);
  },

  dismiss(id?: string | number) {
    toast.dismiss(id);
  },

  apiError(
    error: unknown,
    fallback = "Something went wrong. Please try again."
  ) {
    const message =
      error instanceof Error && error.message.trim()
        ? error.message
        : fallback;

    return toast.error(message, {
      duration: 5000
    });
  }
};