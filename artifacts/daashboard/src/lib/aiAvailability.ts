import { FunctionInvokeError } from "@/integrations/supabase/client";

export function isAiAvailabilityError(error: unknown): error is FunctionInvokeError {
  return (
    error instanceof FunctionInvokeError &&
    (error.code === "AI_RATE_LIMITED" ||
      error.code === "AI_UNAVAILABLE" ||
      error.status === 429 ||
      error.status === 502)
  );
}