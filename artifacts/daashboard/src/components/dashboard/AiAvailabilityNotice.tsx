import { useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isAiAvailabilityError } from "@/lib/aiAvailability";

interface AiAvailabilityNoticeProps {
  error: unknown;
  feature: string;
  onRetry: () => void;
  retrying?: boolean;
  className?: string;
}

export function AiAvailabilityNotice({
  error,
  feature,
  onRetry,
  retrying = false,
  className,
}: AiAvailabilityNoticeProps) {
  const retryAfterSeconds = isAiAvailabilityError(error)
    ? error.retryAfterSeconds ?? (error.status === 429 ? 30 : 15)
    : 0;
  const [secondsLeft, setSecondsLeft] = useState(retryAfterSeconds);

  useEffect(() => {
    setSecondsLeft(retryAfterSeconds);
  }, [retryAfterSeconds, error]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(
      () => setSecondsLeft((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const message =
    error instanceof Error
      ? error.message
      : `${feature} is temporarily unavailable. Please try again in a moment.`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-wrap items-center gap-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-100 ${className ?? ""}`}
    >
      <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <p className="min-w-[12rem] flex-1 text-sm">{message}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        disabled={retrying || secondsLeft > 0}
        className="border-amber-300 bg-background hover:bg-amber-100 dark:border-amber-800 dark:hover:bg-amber-950"
      >
        {retrying ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : (
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
        )}
        {secondsLeft > 0 ? `Try again in ${secondsLeft}s` : "Try again"}
      </Button>
    </div>
  );
}