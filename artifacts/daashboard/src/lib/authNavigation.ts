export const DEFAULT_AUTH_REDIRECT = "/daashboard";

const PENDING_BETA_INTENT_KEY = "daashboard.pending-beta-intent";
const PENDING_BETA_INTENT_MAX_AGE_MS = 2 * 60 * 60 * 1000;

export interface PendingBetaIntent {
  token: string;
  redirectTo: string;
  createdAt: number;
}

export function getSafeRedirect(
  value: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }

  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    if (["/auth", "/sign-in", "/sign-up"].includes(url.pathname)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

export function buildAuthPath(
  path: "/sign-in" | "/sign-up",
  redirectTo: string,
): string {
  return `${path}?redirect=${encodeURIComponent(getSafeRedirect(redirectTo))}`;
}

export function savePendingBetaIntent(token: string, redirectTo: string): boolean {
  try {
    const trimmedToken = token.trim().toUpperCase();
    if (!trimmedToken) return true;

    const intent: PendingBetaIntent = {
      token: trimmedToken,
      redirectTo: getSafeRedirect(redirectTo),
      createdAt: Date.now(),
    };
    sessionStorage.setItem(PENDING_BETA_INTENT_KEY, JSON.stringify(intent));
    return true;
  } catch {
    return false;
  }
}

export function readPendingBetaIntent(): PendingBetaIntent | null {
  try {
    const raw = sessionStorage.getItem(PENDING_BETA_INTENT_KEY);
    if (!raw) return null;

    const intent = JSON.parse(raw) as Partial<PendingBetaIntent>;
    if (
      typeof intent.token !== "string" ||
      !intent.token ||
      typeof intent.createdAt !== "number" ||
      Date.now() - intent.createdAt > PENDING_BETA_INTENT_MAX_AGE_MS
    ) {
      sessionStorage.removeItem(PENDING_BETA_INTENT_KEY);
      return null;
    }

    return {
      token: intent.token,
      redirectTo: getSafeRedirect(intent.redirectTo),
      createdAt: intent.createdAt,
    };
  } catch {
    return null;
  }
}

export function clearPendingBetaIntent(): void {
  try {
    sessionStorage.removeItem(PENDING_BETA_INTENT_KEY);
  } catch {
    // Browsers that block session storage simply have no pending beta intent.
  }
}