/**
 * Supabase compatibility shim — routes all data calls to the Replit API server.
 *
 * Implements the same fluent builder pattern as @supabase/supabase-js so all
 * existing hooks (supabase.from(...).select().eq()...) continue to work without
 * changes. Auth calls are no-ops here — Clerk handles auth in App.tsx.
 */

const BASE_URL = "/api/db";

export class FunctionInvokeError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    details?: { code?: string; retry_after_seconds?: unknown },
  ) {
    super(message);
    this.name = "FunctionInvokeError";
    this.status = status;
    this.code = details?.code;
    const retryAfterSeconds = Number(details?.retry_after_seconds);
    this.retryAfterSeconds =
      Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
        ? retryAfterSeconds
        : undefined;
  }
}

// Helper: get current Clerk session token for auth header.
// Clerk's @clerk/express middleware checks both the __session cookie AND the
// Authorization: Bearer header. In production the cookie may not be forwarded
// through Replit's proxy, so we always send an explicit Bearer token when one
// is available via the Clerk JS singleton.
async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    // window.Clerk is the Clerk JS singleton — available after ClerkProvider mounts.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const clerk = (window as any).Clerk;
    const token: string | null = await clerk?.session?.getToken();
    if (token) return { Authorization: `Bearer ${token}` };
  } catch {
    // Clerk not ready yet — fall back to cookie-based auth.
  }
  return {};
}

type FilterMap = Record<string, unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
class QueryBuilder<T = any> {
  private _table: string;
  private _operation: "select" | "insert" | "update" | "delete" | "upsert" =
    "select";
  private _filters: FilterMap = {};
  private _data: unknown = undefined;
  private _orderColumn?: string;
  private _orderAsc = true;
  private _limitVal?: number;
  private _single = false;
  private _maybeSingle = false;
  private _columns = "*";
  private _rangeFrom?: number;
  private _rangeTo?: number;
  private _ilike?: { column: string; value: string };
  private _or?: string;
  private _isFilters: Array<{ column: string; value: null | boolean }> = [];
  private _neqFilters: FilterMap = {};
  private _gteFilters: FilterMap = {};
  private _lteFilters: FilterMap = {};
  private _inFilters: Record<string, unknown[]> = {};

  constructor(table: string) {
    this._table = table;
  }

  select(columns = "*", _opts?: unknown) {
    // In Supabase, select() after insert/update/upsert requests the mutated rows;
    // it must not turn the mutation back into a read.
    if (
      this._operation !== "insert" &&
      this._operation !== "update" &&
      this._operation !== "upsert" &&
      this._operation !== "delete"
    ) {
      this._operation = "select";
    }
    this._columns = columns;
    return this as unknown as QueryBuilder<T>;
  }

  insert(data: unknown) {
    this._operation = "insert";
    this._data = data;
    return this as unknown as QueryBuilder<T>;
  }

  upsert(data: unknown, _opts?: unknown) {
    this._operation = "upsert";
    this._data = data;
    return this as unknown as QueryBuilder<T>;
  }

  update(data: unknown) {
    this._operation = "update";
    this._data = data;
    return this as unknown as QueryBuilder<T>;
  }

  delete() {
    this._operation = "delete";
    return this as unknown as QueryBuilder<T>;
  }

  eq(column: string, value: unknown) {
    this._filters[column] = value;
    return this;
  }

  neq(column: string, value: unknown) {
    this._neqFilters[column] = value;
    return this;
  }

  is(column: string, value: null | boolean) {
    this._isFilters.push({ column, value });
    return this;
  }

  gte(column: string, value: unknown) {
    this._gteFilters[column] = value;
    return this;
  }

  lte(column: string, value: unknown) {
    this._lteFilters[column] = value;
    return this;
  }

  in(column: string, values: unknown[]) {
    this._inFilters[column] = values;
    return this;
  }

  ilike(column: string, pattern: string) {
    this._ilike = { column, value: pattern };
    return this;
  }

  /** Negation filter — adds a neq/is-not condition */
  not(column: string, _operator: string, _value?: unknown) {
    // Simplified: mark column as "not null" or add neq filter
    this._isFilters.push({ column, value: false }); // false = isNotNull
    return this;
  }

  or(query: string) {
    this._or = query;
    return this;
  }

  order(column: string, opts?: { ascending?: boolean }) {
    this._orderColumn = column;
    this._orderAsc = opts?.ascending !== false;
    return this;
  }

  limit(n: number) {
    this._limitVal = n;
    return this;
  }

  range(from: number, to: number) {
    this._rangeFrom = from;
    this._rangeTo = to;
    return this;
  }

  single() {
    this._single = true;
    return this;
  }

  maybeSingle() {
    this._maybeSingle = true;
    return this;
  }

  then<R>(
    resolve: (v: { data: T | null; error: Error | null }) => R,
    reject?: (e: unknown) => R,
  ): Promise<R> {
    return this._execute().then(resolve, reject);
  }

  private async _execute(): Promise<{ data: T | null; error: Error | null }> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(await getAuthHeaders()),
    };

    try {
      if (this._operation === "select") {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(this._filters)) {
          params.set(`eq_${k}`, String(v));
        }
        for (const [k, v] of Object.entries(this._neqFilters)) {
          params.set(`neq_${k}`, String(v));
        }
        for (const { column, value } of this._isFilters) {
          params.set(`is_${column}`, value === null ? "null" : String(value));
        }
        for (const [k, v] of Object.entries(this._gteFilters)) {
          params.set(`gte_${k}`, String(v));
        }
        for (const [k, v] of Object.entries(this._lteFilters)) {
          params.set(`lte_${k}`, String(v));
        }
        for (const [k, v] of Object.entries(this._inFilters)) {
          params.set(`in_${k}`, (v as string[]).join(","));
        }
        if (this._ilike) {
          params.set(`ilike_${this._ilike.column}`, this._ilike.value);
        }
        if (this._or) params.set("_or", this._or);
        if (this._orderColumn) params.set("_order", this._orderColumn);
        if (!this._orderAsc) params.set("_desc", "1");
        if (this._limitVal !== undefined)
          params.set("_limit", String(this._limitVal));
        if (this._rangeFrom !== undefined)
          params.set("_from", String(this._rangeFrom));
        if (this._rangeTo !== undefined)
          params.set("_to", String(this._rangeTo));

        const resp = await fetch(
          `${BASE_URL}/${this._table}?${params.toString()}`,
          { headers, cache: "no-store" },
        );
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: resp.statusText }));
          return { data: null, error: new Error(err.error ?? resp.statusText) };
        }
        const json = await resp.json();
        if (this._single || this._maybeSingle) {
          const row = Array.isArray(json) ? (json[0] ?? null) : json;
          return { data: row as T, error: null };
        }
        return { data: json as T, error: null };
      }

      if (this._operation === "insert") {
        const resp = await fetch(`${BASE_URL}/${this._table}`, {
          method: "POST",
          headers,
          body: JSON.stringify({ data: this._data }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: resp.statusText }));
          return { data: null, error: new Error(err.error ?? resp.statusText) };
        }
        const json = await resp.json();
        if (this._single || this._maybeSingle) {
          const row = Array.isArray(json) ? (json[0] ?? null) : json;
          if (this._single && !row) {
            return { data: null, error: new Error("Expected one inserted row") };
          }
          return { data: row as T, error: null };
        }
        return { data: json as T, error: null };
      }

      if (this._operation === "upsert") {
        // PUT triggers INSERT … ON CONFLICT DO UPDATE on the server.
        const resp = await fetch(`${BASE_URL}/${this._table}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ data: this._data }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: resp.statusText }));
          return { data: null, error: new Error(err.error ?? resp.statusText) };
        }
        const json = await resp.json();
        if (this._single || this._maybeSingle) {
          const row = Array.isArray(json) ? (json[0] ?? null) : json;
          if (this._single && !row) {
            return { data: null, error: new Error("Expected one upserted row") };
          }
          return { data: row as T, error: null };
        }
        return { data: json as T, error: null };
      }

      if (this._operation === "update") {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(this._filters)) {
          params.set(`eq_${k}`, String(v));
        }
        const resp = await fetch(
          `${BASE_URL}/${this._table}?${params.toString()}`,
          {
            method: "PATCH",
            headers,
            body: JSON.stringify({ data: this._data }),
          },
        );
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: resp.statusText }));
          return { data: null, error: new Error(err.error ?? resp.statusText) };
        }
        const json = await resp.json();
        if (this._single || this._maybeSingle) {
          const row = Array.isArray(json) ? (json[0] ?? null) : json;
          if (this._single && !row) {
            return { data: null, error: new Error("Expected one updated row") };
          }
          return { data: row as T, error: null };
        }
        return { data: json as T, error: null };
      }

      if (this._operation === "delete") {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(this._filters)) {
          params.set(`eq_${k}`, String(v));
        }
        const resp = await fetch(
          `${BASE_URL}/${this._table}?${params.toString()}`,
          { method: "DELETE", headers },
        );
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: resp.statusText }));
          return { data: null, error: new Error(err.error ?? resp.statusText) };
        }
        return { data: null, error: null };
      }

      return { data: null, error: new Error("Unknown operation") };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  }
}

/** Supabase-compatible adapter backed by the authenticated App Storage flow. */
class StorageBucketShim {
  private _bucket: string;
  constructor(bucket: string) {
    this._bucket = bucket;
  }

  async upload(path: string, file: File | Blob) {
    try {
      const namedFile = file as File;
      const name = namedFile.name || path.split("/").pop() || "upload";
      const contentType = file.type || "application/octet-stream";
      const request = await fetch("/api/storage/user-uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) },
        body: JSON.stringify({ bucket: this._bucket, name, size: file.size, contentType }),
      });
      const requestBody = await request.json().catch(() => ({}));
      if (!request.ok || !requestBody.uploadURL || !requestBody.objectPath || !requestBody.claimToken) {
        return { error: new Error(requestBody.error || "Unable to start file upload") };
      }
      const uploaded = await fetch(requestBody.uploadURL, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
      });
      if (!uploaded.ok) return { error: new Error("File upload failed") };
      const claim = await fetch("/api/storage/user-uploads/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) },
        body: JSON.stringify({
          bucket: this._bucket,
          objectPath: requestBody.objectPath,
          name,
          size: file.size,
          contentType,
          claimToken: requestBody.claimToken,
        }),
      });
      const claimBody = await claim.json().catch(() => ({}));
      if (!claim.ok) return { error: new Error(claimBody.error || "Unable to save uploaded file") };
      return { error: null, data: { path: requestBody.objectPath } };
    } catch (error) {
      return { error: error as Error };
    }
  }

  getPublicUrl(path: string) {
    return { data: { publicUrl: `/api/storage${path.startsWith("/objects/") ? path : `/objects/${path}`}` } };
  }

  async remove(paths: string[]) {
    for (const objectPath of paths) {
      const response = await fetch("/api/storage/user-uploads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) },
        body: JSON.stringify({ bucket: this._bucket, objectPath }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        return { error: new Error(body.error || "Unable to delete uploaded file") };
      }
    }
    return { error: null };
  }

  async createSignedUrl(path: string, _expiresIn: number) {
    if (path.startsWith("/objects/")) {
      try {
        const response = await fetch(`/api/storage${path}`, {
          headers: await getAuthHeaders(),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          return {
            data: null,
            error: new Error(body.error || "Unable to open uploaded file"),
          };
        }
        const objectUrl = URL.createObjectURL(await response.blob());
        return { data: { signedUrl: objectUrl }, error: null };
      } catch (error) {
        return { data: null, error: error as Error };
      }
    }
    // Preserve the compatibility URL for legacy public assets. Private
    // dashboard uploads always use the /objects/ path above.
    return { data: { signedUrl: `/api/storage/${this._bucket}/${path}` }, error: null };
  }

  list(_prefix?: string) {
    return Promise.resolve({ data: [], error: null });
  }
}

class StorageShim {
  from(bucket: string) {
    return new StorageBucketShim(bucket);
  }
}

/** Read the current Clerk user from the global Clerk instance.
 *  Works in any async context (not hooks-only). */
function getClerkUser(): { id: string; email?: string; user_metadata?: { full_name?: string } } | null {
  // Clerk sets window.Clerk after ClerkProvider mounts
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clerk = (globalThis as any).Clerk ?? (globalThis as any).__clerk;
  const clerkUser = clerk?.user;
  if (!clerkUser) return null;
  return {
    id: clerkUser.id as string,
    email: clerkUser.primaryEmailAddress?.emailAddress as string | undefined,
    user_metadata: {
      full_name: clerkUser.fullName as string | undefined,
    },
  };
}

/** Auth shim — delegates to Clerk; used only for legacy call sites that
 *  haven't been updated to use useAuth / useUser yet */
const authShim = {
  async getSession() {
    const user = getClerkUser();
    return { data: { session: user ? { user } : null }, error: null };
  },
  async getUser() {
    const user = getClerkUser();
    return { data: { user }, error: null };
  },
  async signInWithPassword(_opts: unknown) {
    return { error: new Error("Use the secure /sign-in page.") };
  },
  async signUp(_opts: unknown) {
    return { error: new Error("Use the secure /sign-up page.") };
  },
  async signOut(_opts?: unknown) {
    return { error: null };
  },
  onAuthStateChange(_cb: unknown) {
    return { data: { subscription: { unsubscribe: () => {} } } };
  },
};

/** Edge functions shim — routes to Express /api/fn/:name */
const functionsShim = {
  async invoke(name: string, opts?: { body?: unknown }) {
    try {
      const authHeaders = await getAuthHeaders();
      const resp = await fetch(`/api/fn/${name}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify(opts?.body ?? {}),
      });
      if (!resp.ok) {
        const err = await resp
          .json()
          .catch(() => ({ error: resp.statusText })) as {
          error?: string;
          code?: string;
          retry_after_seconds?: unknown;
        };
        return {
          data: null,
          error: new FunctionInvokeError(
            err.error ?? resp.statusText,
            resp.status,
            err,
          ),
        };
      }
      const data = await resp.json();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  },
};

/** RPC shim — routes to Express /api/rpc/:name */
async function rpcShim(
  name: string,
  params?: Record<string, unknown>,
): Promise<{ data: unknown; error: Error | null }> {
  try {
    const authHeaders = await getAuthHeaders();
    const resp = await fetch(`/api/rpc/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify(params ?? {}),
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ error: resp.statusText }));
      return { data: null, error: new Error(err.error ?? resp.statusText) };
    }
    const data = await resp.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err as Error };
  }
}

export const supabase = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from<T = any>(table: string): QueryBuilder<T> {
    return new QueryBuilder<T>(table);
  },
  auth: authShim,
  storage: new StorageShim(),
  functions: functionsShim,
  rpc(name: string, params?: Record<string, unknown>) {
    return rpcShim(name, params);
  },
};

// Re-export type so existing `import type { Database }` still compiles
export type { Database } from "./types";
