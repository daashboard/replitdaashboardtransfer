// Fetch YouTube video metadata (title, author, view count, published date, thumbnail)
// via a lightweight scrape of the watch page. Falls back to oEmbed for title/author/thumbnail.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function extract(html: string, re: RegExp): string | null {
  const m = html.match(re);
  return m ? m[1] : null;
}

function parseIsoDate(s: string | null): string | null {
  if (!s) return null;
  const d = new Date(s);
  if (isNaN(d.getTime())) return null;
  return d.toISOString();
}

async function fetchOEmbed(videoId: string) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function scrapeWatchPage(videoId: string) {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=en&gl=US`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Cookie": "CONSENT=YES+cb.20210328-17-p0.en+FX+000; SOCS=CAI",
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { videoId } = await req.json();
    if (!videoId || typeof videoId !== "string") {
      return new Response(JSON.stringify({ error: "videoId required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const [oembed, html] = await Promise.all([fetchOEmbed(videoId), scrapeWatchPage(videoId)]);

    let title: string | null = oembed?.title ?? null;
    let author: string | null = oembed?.author_name ?? null;
    const thumbnail: string | null =
      oembed?.thumbnail_url ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    let views: number | null = null;
    let publishedAt: string | null = null;

    if (html) {
      // View count - from ytInitialData, meta tag, or interaction count
      const viewCountStr =
        extract(html, /"viewCount":"(\d+)"/) ||
        extract(html, /"videoViewCountRenderer":\s*\{\s*"viewCount":\s*\{\s*"simpleText":"([\d,]+)/) ||
        extract(html, /itemprop="interactionCount"\s+content="(\d+)"/) ||
        extract(html, /interactionCount"\s*content="(\d+)"/);
      if (viewCountStr) {
        const n = parseInt(viewCountStr.replace(/,/g, ""), 10);
        if (!isNaN(n)) views = n;
      }

      // Published date - try many possible sources
      publishedAt =
        parseIsoDate(extract(html, /"uploadDate":"([^"]+)"/)) ||
        parseIsoDate(extract(html, /"publishDate":"([^"]+)"/)) ||
        parseIsoDate(extract(html, /itemprop="datePublished"[^>]*content="([^"]+)"/)) ||
        parseIsoDate(extract(html, /content="([^"]+)"[^>]*itemprop="datePublished"/)) ||
        parseIsoDate(extract(html, /itemprop="uploadDate"[^>]*content="([^"]+)"/)) ||
        parseIsoDate(extract(html, /content="([^"]+)"[^>]*itemprop="uploadDate"/)) ||
        parseIsoDate(extract(html, /"datePublished":"([^"]+)"/)) ||
        parseIsoDate(extract(html, /"publishDate":\s*\{\s*"simpleText":"([^"]+)"/)) ||
        parseIsoDate(extract(html, /"dateText":\s*\{\s*"simpleText":"(?:Premiered\s+|Streamed\s+live\s+on\s+|Published\s+on\s+)?([^"]+)"/));

      // Fallbacks for title/author if oEmbed failed
      if (!title) title = extract(html, /<meta name="title" content="([^"]+)"/);
      if (!author) author = extract(html, /"ownerChannelName":"([^"]+)"/);
    }

    return new Response(
      JSON.stringify({ videoId, title, author, thumbnail, views, publishedAt }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
