/**
 * AI provider helpers for the edge-function replacement routes.
 *
 * Two providers are supported:
 *  - Perplexity (Replit Connector) — web-search-capable chat completions,
 *    used by every AI feature (it powered all the original edge functions).
 *    Auth is handled automatically by the connector; no API key needed.
 *  - OpenAI (`OPENAI_API_KEY`) — optional; when present, Daash Chat prefers
 *    GPT-4o for conversation quality and falls back to Perplexity otherwise.
 *
 * All helpers throw `AiNotConfiguredError` when the required provider is
 * absent so routes can translate that into a graceful 503.
 */

import { ReplitConnectors } from "@replit/connectors-sdk";

// Lazily instantiated — one instance per process.
let _connectors: ReplitConnectors | null = null;
function getConnectors(): ReplitConnectors {
  if (!_connectors) _connectors = new ReplitConnectors();
  return _connectors;
}

export class AiNotConfiguredError extends Error {
  constructor(feature: string) {
    super(
      `${feature} is not yet configured. Connect the required API key to enable this feature.`,
    );
    this.name = "AiNotConfiguredError";
  }
}

export class AiServiceError extends Error {
  readonly status: 429 | 502;
  readonly retryAfterSeconds: number;

  constructor(
    status: 429 | 502,
    retryAfterSeconds = status === 429 ? 30 : 15,
  ) {
    super(
      status === 429
        ? "The AI provider is rate limited."
        : "The AI provider is temporarily unavailable.",
    );
    this.name = "AiServiceError";
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function getAiServiceErrorResponse(error: unknown, feature: string) {
  if (!(error instanceof AiServiceError)) return null;

  const isRateLimited = error.status === 429;
  return {
    status: error.status,
    retryAfterSeconds: error.retryAfterSeconds,
    body: {
      code: isRateLimited ? "AI_RATE_LIMITED" : "AI_UNAVAILABLE",
      error: isRateLimited
        ? `${feature} is busy right now. Please try again in ${error.retryAfterSeconds} seconds.`
        : `${feature} is temporarily unavailable. Please try again in a moment.`,
      retry_after_seconds: error.retryAfterSeconds,
    },
  };
}

function isTransientProviderStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

function throwProviderResponseError(
  status: number,
  retryAfterHeader: string | null,
  feature: string,
): never {
  if (isTransientProviderStatus(status)) {
    const retryAfter = Number.parseInt(retryAfterHeader ?? "", 10);
    throw new AiServiceError(
      status === 429 ? 429 : 502,
      Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter
        : undefined,
    );
  }

  if (status === 401 || status === 403) {
    throw new AiNotConfiguredError(feature);
  }

  throw new Error("The AI provider rejected this request.");
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiChatResult {
  content: string;
  citations: string[];
}

/** Perplexity is always available via the Replit connector. */
export function hasPerplexity(): boolean {
  return true;
}

export function hasOpenAI(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

/** Chat completion via Perplexity `sonar` (live web search + citations). */
export async function perplexityChat(
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number; feature?: string } = {},
): Promise<AiChatResult> {
  const connectors = getConnectors();

  let resp: Response;
  try {
    resp = await connectors.proxy("perplexity", "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar",
        messages,
        ...(opts.maxTokens ? { max_tokens: opts.maxTokens } : {}),
        temperature: opts.temperature ?? 0.2,
      }),
    });
  } catch (connErr) {
    console.error("Perplexity connector error:", connErr);
    throw new AiServiceError(502);
  }

  if (!resp.ok) {
    const text = await resp.text();
    console.error("Perplexity API error:", resp.status, text);
    throwProviderResponseError(
      resp.status,
      resp.headers.get("retry-after"),
      opts.feature ?? "This feature",
    );
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    citations?: string[];
  };
  return {
    content: data.choices?.[0]?.message?.content ?? "",
    citations: Array.isArray(data.citations) ? data.citations : [],
  };
}

/** Chat completion via OpenAI GPT-4o (no live web search, no citations). */
export async function openaiChat(
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number; feature?: string } = {},
): Promise<AiChatResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new AiNotConfiguredError(opts.feature ?? "This feature");

  let resp: Response;
  try {
    resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages,
        ...(opts.maxTokens ? { max_tokens: opts.maxTokens } : {}),
        temperature: opts.temperature ?? 0.7,
      }),
    });
  } catch (error) {
    console.error("OpenAI connection error:", error);
    throw new AiServiceError(502);
  }

  if (!resp.ok) {
    const text = await resp.text();
    console.error("OpenAI API error:", resp.status, text);
    throwProviderResponseError(
      resp.status,
      resp.headers.get("retry-after"),
      opts.feature ?? "This feature",
    );
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    content: data.choices?.[0]?.message?.content ?? "",
    citations: [],
  };
}

/** Extract the first JSON object from a model response (handles ``` fences). */
export function extractJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    const fence = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) {
      try {
        return JSON.parse(fence[1].trim());
      } catch {
        /* fall through */
      }
    }
    const obj = content.match(/\{[\s\S]*\}/);
    if (obj) return JSON.parse(obj[0]);
    throw new Error("Could not parse AI response as JSON");
  }
}
