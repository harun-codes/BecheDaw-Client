"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Trash2, X } from "lucide-react";

interface AIConfirmModalProps {
  type: "single" | "all";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function AIConfirmModal({
  type,
  onConfirm,
  onCancel
}: AIConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const cancelRef = useRef<HTMLButtonElement>(null);

  const isDeleteAll = type === "all";

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    cancelRef.current?.focus();

    return () => {
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="ai-confirm-title"
      aria-describedby="ai-confirm-description"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[360px] overflow-visible border-0 bg-transparent p-0 outline-none backdrop:bg-slate-950/35 backdrop:backdrop-blur-[4px]"
    >
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.92,
          y: 15
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }}
        transition={{
          duration: 0.22,
          ease: "easeOut"
        }}
        className="relative overflow-hidden rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.20)]"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation"
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <Trash2
                size={23}
                strokeWidth={1.8}
                className="text-red-600"
              />
            </div>
          </div>

          <h3
            id="ai-confirm-title"
            className="text-[20px] font-bold tracking-tight text-[#172033]"
          >
            {isDeleteAll
              ? "Clear all conversations?"
              : "Delete conversation?"}
          </h3>

          <p
            id="ai-confirm-description"
            className="mt-2 max-w-[280px] text-[14px] leading-6 text-slate-500"
          >
            {isDeleteAll
              ? "All your saved conversations will be permanently removed from this tab."
              : "This conversation and its search history will be permanently removed."}
          </p>

          <p className="mt-2 text-xs font-medium text-red-500">
            This action cannot be undone.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075e46]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-sm transition-all hover:bg-red-700 active:scale-[0.98]"
          >
            <Trash2 size={16} />

            {isDeleteAll ? "Clear all" : "Delete"}
          </button>
        </div>
      </motion.div>
    </dialog>
  );
}