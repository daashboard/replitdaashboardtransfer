// One-time admin bulk action: resolve short TikTok links (tiktok.com/t/XXXX)
// into full video URLs (tiktok.com/@user/video/1234567890) and update foundation_videos.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

const FULL_RE = /tiktok\.com\/@[^/]+\/video\/(\d+)/;

function isShortLink(url: string) {
  return /tiktok\.com\/(t\/|[A-Za-z0-9]{5,12}\/?$)/.test(url) && !FULL_RE.test(url);
}

function pickFull(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  const m = candidate.match(FULL_RE);
  if (!m) return null;
  const handle = candidate.match(/tiktok\.com\/(@[^/]+)\/video\/\d+/);
  if (!handle) return null;
  return `https://www.tiktok.com/${handle[1]}/video/${m[1]}`;
}

async function resolveShortLink(url: string): Promise<string | null> {
  // 1) Follow the redirect chain
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    });
    const fromUrl = pickFull(res.url);
    if (fromUrl) return fromUrl;

    const html = await res.text();
    const fromCanonical =
      pickFull(html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1]) ??
      pickFull(html.match(/property="og:url"[^>]+content="([^"]+)"/i)?.[1]) ??
      pickFull(html.match(/"canonical":"([^"]+)"/)?.[1]?.replace(/\\u002F/g, "/")) ??
      pickFull(html);
    if (fromCanonical) return fromCanonical;
  } catch (_) {
    // fall through
  }

  // 2) Try TikTok oEmbed (server-side has no CORS restriction)
  try {
    const res = await fetch(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
      { headers: { "User-Agent": UA } },
    );
    if (res.ok) {
      const data = await res.json();
      const fromEmbed =
        pickFull(
          data?.author_url && data?.embed_product_id
            ? `${data.author_url}/video/${data.embed_product_id}`
            : null,
        ) ?? pickFull(typeof data?.html === "string" ? data.html : null);
      if (fromEmbed) return fromEmbed;
    }
  } catch (_) {
    // ignore
  }

  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: isAdmin } = await admin.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) return json({ error: "Access denied" }, 403);

    const { data: videos, error: listErr } = await admin
      .from("foundation_videos")
      .select("id, title, tiktok_url");
    if (listErr) return json({ error: listErr.message }, 500);

    const targets = (videos ?? []).filter((v) => isShortLink(v.tiktok_url));

    const results: Array<{
      id: string;
      title: string;
      from: string;
      to: string | null;
      status: "updated" | "failed";
    }> = [];

    for (const v of targets) {
      const resolved = await resolveShortLink(v.tiktok_url);
      if (!resolved) {
        results.push({ id: v.id, title: v.title, from: v.tiktok_url, to: null, status: "failed" });
        continue;
      }
      const { error: upErr } = await admin
        .from("foundation_videos")
        .update({ tiktok_url: resolved })
        .eq("id", v.id);
      results.push({
        id: v.id,
        title: v.title,
        from: v.tiktok_url,
        to: resolved,
        status: upErr ? "failed" : "updated",
      });
    }

    return json({
      total: videos?.length ?? 0,
      shortLinks: targets.length,
      updated: results.filter((r) => r.status === "updated").length,
      failed: results.filter((r) => r.status === "failed").length,
      results,
    });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
