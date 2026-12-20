"use client";

import { Toaster } from "sonner";
import {
  CircleCheck,
  CircleAlert,
  Info,
  TriangleAlert,
  LoaderCircle
} from "lucide-react";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      theme="light"
      closeButton
      expand={false}
      visibleToasts={3}
      duration={4000}
      gap={12}
      offset={24}
      mobileOffset={16}
      icons={{
        success: (
          <CircleCheck className="h-5 w-5 text-emerald-600" />
        ),
        error: (
          <CircleAlert className="h-5 w-5 text-red-600" />
        ),
        info: (
          <Info className="h-5 w-5 text-blue-600" />
        ),
        warning: (
          <TriangleAlert className="h-5 w-5 text-amber-600" />
        ),
        loading: (
          <LoaderCircle className="h-5 w-5 animate-spin text-emerald-600" />
        )
      }}
      toastOptions={{
        style: {
          borderRadius: "16px",
          padding: "16px",
          fontSize: "14px",
          fontWeight: 500,
          boxShadow: "0 12px 35px rgba(15,23,42,0.12)"
        },
        classNames: {
          toast: "!border !bg-white !text-slate-900",
          title: "!font-semibold",
          description: "!text-slate-500",
          success: "!border-emerald-200",
          error: "!border-red-200",
          warning: "!border-amber-200",
          info: "!border-blue-200",
          closeButton: "!bg-white !border-slate-200"
        }
      }}
    />
  );
}