import type { Request, Response } from "express";
import { z } from "zod";
import { and, eq, like } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { db, foundationVideosTable, userRolesTable } from "@workspace/db";

const YOUTUBE_TIMEOUT_MS = 5_000;
const TIKTOK_TIMEOUT_MS = 8_000;
const MAX_TIKTOK_REDIRECTS = 5;
const ALLOWED_TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com",
]);

export const youtubeMetadataRequestSchema = z.object({
  videoId: z.string().trim().regex(/^[A-Za-z0-9_-]{6,20}$/).or(z.string().trim().url()),
}).strict();

// The regex above intentionally accepts the normal 11-character YouTube ID;
// URL parsing below also supports callers that send the original review URL.
function youtubeUrl(value: string): { id: string; url: string } | null {
  let id = value;
  try {
    const parsed = new URL(value);
    if (!["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(parsed.hostname)) {
      return null;
    }
    if (parsed.hostname === "youtu.be") id = parsed.pathname.slice(1);
    else if (parsed.pathname === "/watch") id = parsed.searchParams.get("v") ?? "";
    else {
      const match = parsed.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]{6,})/);
      id = match?.[1] ?? "";
    }
  } catch {
    // The value can be a bare video ID.
  }
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
  return { id, url: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}` };
}

export async function fetchWithTimeout(
  input: string,
  init: RequestInit = {},
  timeoutMs = YOUTUBE_TIMEOUT_MS,
): Promise<globalThis.Response> {
  const signal = AbortSignal.timeout(timeoutMs);
  return fetch(input, { ...init, signal });
}

export async function youtubeMetadataHandler(req: Request, res: Response) {
  const parsed = youtubeMetadataRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "A valid YouTube video ID or URL is required." });
  const target = youtubeUrl(parsed.data.videoId);
  if (!target) return res.status(400).json({ error: "The supplied URL is not a valid YouTube video." });

  try {
    const response = await fetchWithTimeout(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(target.url)}&format=json`,
    );
    if (!response.ok) return res.status(response.status === 404 ? 404 : 502).json({ error: "YouTube video metadata is unavailable." });
    const data = await response.json() as { title?: unknown; author_name?: unknown; thumbnail_url?: unknown };
    if (typeof data.title !== "string" || !data.title.trim()) {
      return res.status(502).json({ error: "YouTube returned incomplete video metadata." });
    }
    return res.json({
      title: data.title.trim(),
      thumbnail: typeof data.thumbnail_url === "string" ? data.thumbnail_url : `https://i.ytimg.com/vi/${target.id}/hqdefault.jpg`,
      author: typeof data.author_name === "string" ? data.author_name : null,
      views: null,
      publishedAt: null,
    });
  } catch (error) {
    req.log.warn({ error }, "YouTube metadata request failed");
    return res.status(502).json({ error: "YouTube metadata is temporarily unavailable." });
  }
}

export function isAllowedTikTokUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) &&
      ALLOWED_TIKTOK_HOSTS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isCanonicalTikTokVideoUrl(value: string): boolean {
  if (!isAllowedTikTokUrl(value)) return false;
  try {
    return /^\/@[^/]+\/video\/\d+(?:\/)?$/.test(new URL(value).pathname);
  } catch {
    return false;
  }
}

export async function resolveTikTokUrl(start: string): Promise<string> {
  if (!isAllowedTikTokUrl(start)) throw new Error("TikTok links must use an approved TikTok host.");
  let current = start;
  for (let redirects = 0; redirects <= MAX_TIKTOK_REDIRECTS; redirects += 1) {
    const response = await fetchWithTimeout(current, { redirect: "manual" }, TIKTOK_TIMEOUT_MS);
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error("TikTok returned an invalid redirect.");
      const next = new URL(location, current).toString();
      if (!isAllowedTikTokUrl(next)) throw new Error("TikTok redirected to an unapproved host.");
      current = next;
      continue;
    }
    if (!response.ok) throw new Error(`TikTok returned HTTP ${response.status}.`);
    if (!isCanonicalTikTokVideoUrl(current)) throw new Error("TikTok did not return a canonical video URL.");
    return current;
  }
  throw new Error("TikTok redirected too many times.");
}

async function requireAdmin(req: Request, res: Response): Promise<boolean> {
  const userId = getAuth(req)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  const [role] = await db.select({ id: userRolesTable.id })
    .from(userRolesTable)
    .where(and(eq(userRolesTable.userId, userId), eq(userRolesTable.role, "admin")))
    .limit(1);
  if (!role) {
    res.status(403).json({ error: "Admin access required" });
    return false;
  }
  return true;
}

export async function resolveTikTokLinksHandler(req: Request, res: Response) {
  if (!(await requireAdmin(req, res))) return;
  const videos = await db.select({ id: foundationVideosTable.id, tiktokUrl: foundationVideosTable.tiktokUrl })
    .from(foundationVideosTable)
    .where(like(foundationVideosTable.tiktokUrl, "%/t/%"));
  let updated = 0;
  let failed = 0;
  for (const video of videos) {
    try {
      const resolved = await resolveTikTokUrl(video.tiktokUrl);
      await db.update(foundationVideosTable)
        .set({ tiktokUrl: resolved, updatedAt: new Date() })
        .where(eq(foundationVideosTable.id, video.id));
      updated += 1;
    } catch (error) {
      failed += 1;
      req.log.warn({ error, videoId: video.id }, "Unable to resolve TikTok short link");
    }
  }
  return res.json({ updated, failed, shortLinks: videos.length });
}