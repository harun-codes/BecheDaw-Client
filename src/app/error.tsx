"use client";

import ErrorState from "@/components/shared/error-state";

interface ErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
  retry?: () => void;
}

export default function ErrorPage({
  error,
  reset,
  retry
}: ErrorProps) {
  return (
    <ErrorState
      title="Something went wrong"
      description="We couldn't load this page. Please try again or return to the marketplace."
      onRetry={retry ?? reset}
      digest={error.digest}
    />
  );
}