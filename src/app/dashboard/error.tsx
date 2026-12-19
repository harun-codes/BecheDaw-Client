"use client";

import ErrorState from "@/components/shared/error-state";

interface DashboardErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
  retry?: () => void;
}

export default function DashboardError({
  error,
  reset,
  retry
}: DashboardErrorProps) {
  return (
    <ErrorState
      title="Dashboard unavailable"
      description="We couldn't load your dashboard information. Please try again in a moment."
      onRetry={retry ?? reset}
      digest={error.digest}
    />
  );
}