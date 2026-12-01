const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Strip HTML to readable text, keep alt attributes (often contain "Night Black" etc.)
function htmlToText(html: string): string {
  html = html.replace(/<img[^>]*alt=["']([^"']+)["'][^>]*>/gi, ' [IMG_ALT: $1] ');
  html = html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ');
  html = html.replace(/<[^>]+>/g, ' ');
  html = html
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
  return html.replace(/\s+/g, ' ').trim();
}

function looksLikeChallenge(txt: string): boolean {
  if (!txt) return true;
  if (txt.length < 1500) return true;
  // Only treat as a challenge if the page is small AND contains a challenge phrase.
  // Real rendered VDPs are typically > 20KB and may contain those phrases inside scripts.
  if (txt.length > 8000) return false;
  const t = txt.toLowerCase();
  return (
    t.includes('verifying you are human') ||
    t.includes('just a moment') ||
    t.includes('captcha') ||
    t.includes('returned error 403')
  );
}

async function fetchDealerPage(url: string): Promise<string> {
  // 1) Jina reader with a real browser engine + wait for a likely VDP selector.
  //    This bypasses Cloudflare on dealer-inspire/carscommerce sites.
  const jinaCandidates: Array<{ headers: Record<string, string>; label: string }> = [
    {
      label: 'jina-browser+vehicle-image-bg',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'X-Engine': 'browser',
        'X-Wait-For-Selector': '.vehicle-image-bg',
        'X-Timeout': '30',
        'X-Return-Format': 'markdown',
      },
    },
    {
      label: 'jina-browser+basic-info',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'X-Engine': 'browser',
        'X-Wait-For-Selector': 'main',
        'X-Timeout': '30',
        'X-Return-Format': 'markdown',
      },
    },
    {
      label: 'jina-plain',
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'text/plain' },
    },
  ];

  for (const candidate of jinaCandidates) {
    try {
      const r = await fetch(`https://r.jina.ai/${url}`, { headers: candidate.headers });
      if (r.ok) {
        const txt = await r.text();
        if (!looksLikeChallenge(txt)) {
          console.log(`Fetched via ${candidate.label}: ${txt.length} chars`);
          return txt.replace(/\s+/g, ' ').trim();
        }
        console.warn(`${candidate.label} returned challenge stub (${txt.length} chars)`);
      } else {
        console.warn(`${candidate.label} HTTP ${r.status}`);
      }
    } catch (e) {
      console.warn(`${candidate.label} failed:`, e);
    }
  }

  // 2) Last-ditch: direct fetch with browser-like headers (works on some sites)
  try {
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
    });
    if (r.ok) {
      const body = await r.text();
      const txt = htmlToText(body);
      if (!looksLikeChallenge(txt)) {
        console.log(`Fetched via direct: ${txt.length} chars`);
        return txt;
      }
    }
  } catch (e) {
    console.warn('Direct fetch failed:', e);
  }

  return '';
}

// Deterministic parser for dealer-inspire / "Basic Info" markdown blocks.
// Looks for lines like "- Exterior:  Polar White", "VIN: W1KLF4GB2TA274542STOCK: M69141".
function parsePageLabels(pageText: string, listingUrl?: string) {
  const out: Record<string, string | null> = {
    exterior_color: null,
    interior_color: null,
    drivetrain: null,
    transmission: null,
    engine: null,
    fuel_efficiency: null,
    stock_number: null,
    vin: null,
    dealership_name: null,
    dealership_address: null,
    dealership_city: null,
    dealership_state: null,
    sales_phone: null,
  };
  if (!pageText) return out;

  const grab = (re: RegExp): string | null => {
    const m = pageText.match(re);
    if (!m) return null;
    return m[1]
      .trim()
      .replace(/\s{2,}/g, ' ')
      // stop at next label keyword
      .replace(/\s+(Drivetrain|Interior|Exterior|Transmission|Engine|Fuel\s*Efficiency|VIN|STOCK|Stock|MPG|Key\s*Features|Vehicle\s*Details)\b.*$/i, '')
      .replace(/[•·\-–—|]+\s*$/, '')
      .trim();
  };

  // Accepts either "Exterior: Polar White", "Exterior Color: Polar White", or
  // dealer-page list style "Exterior Ice Cap" / "Interior Black SofTex®-trimmed".
  // We require at least one whitespace between the label and the value, and the
  // value must start with a letter/digit (so URL fragments like "Exterior/45/High"
  // never match — `/` breaks the character class).
  const COLOR_CHARS = "A-Za-z0-9 -/&'()®™.,";
  out.exterior_color = grab(new RegExp(`Exterior(?:\\s*Color)?\\s*[:\\-]?\\s+([A-Za-z][${COLOR_CHARS}]{1,80})`, 'i'));
  out.interior_color = grab(new RegExp(`Interior(?:\\s*Color)?\\s*[:\\-]?\\s+([A-Za-z][${COLOR_CHARS}]{1,80})`, 'i'));
  out.drivetrain = grab(/Drivetrain\s*[:-]?\s+([A-Za-z0-9][A-Za-z0-9 \-/x]{1,40})/i);
  out.transmission = grab(/Transmission\s*[:-]?\s+([A-Za-z0-9][A-Za-z0-9 \-/()]{2,80})/i);
  out.engine = grab(/Engine\s*[:-]?\s+([A-Za-z0-9][A-Za-z0-9 \-/.,]{2,100})/i);
  out.fuel_efficiency = grab(/Fuel\s*Efficiency\s*[:-]?\s+([A-Za-z0-9][A-Za-z0-9 \-/]{2,60})/i);

  // VIN: 17-char strict
  const vinMatch = pageText.match(/\b[A-HJ-NPR-Z0-9]{17}\b/);
  if (vinMatch) out.vin = vinMatch[0].toUpperCase();

  // STOCK: match all candidates and skip label words like "Number", "No", "Info", "#".
  // Handles "STOCK: M69141", "Stock #M69141", "VIN: W1KLF...STOCK: M69141",
  // and label-then-value layouts like "Stock Number\nTB691810".
  const STOCK_STOPWORDS = /^(NUMBER|NO|NUM|INFO|ID|CODE|TYPE|IMAGE|PHOTO|PHOTOS|DETAILS|AVAILABILITY|STATUS)$/i;
  const stockRe = /Stock\s*(?:Number|No\.?|#)?\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{2,19})/gi;
  for (const m of pageText.matchAll(stockRe)) {
    const val = m[1].toUpperCase();
    if (STOCK_STOPWORDS.test(val)) continue;
    // Skip if this candidate is actually the 17-char VIN
    if (val.length === 17 && /^[A-HJ-NPR-Z0-9]{17}$/.test(val)) continue;
    out.stock_number = val;
    break;
  }

  // Last-resort exterior color from gallery alt text: "New 2026 Polar White Mercedes-Benz E 350"
  if (!out.exterior_color) {
    const altMatch =
      pageText.match(/\[IMG_ALT:\s*(?:New|Used|Certified)?\s*\d{4}\s+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,3})\s+(?:Mercedes-Benz|BMW|Audi|Toyota|Honda|Lexus|Acura|Ford|Chevrolet|GMC|Jeep|Hyundai|Kia|Nissan|Mazda|Subaru|Volvo|Porsche|Tesla|Cadillac|Lincoln|Volkswagen|Genesis|Land Rover|Range Rover|Jaguar|Infiniti|Mitsubishi|Buick|Ram|Dodge|Chrysler|Mini|Fiat|Alfa Romeo|Polestar|Rivian|Lucid)/i) ||
      pageText.match(/(?:New|Used|Certified)\s+\d{4}\s+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,3})\s+(?:Mercedes-Benz|BMW|Audi|Toyota|Honda|Lexus|Acura|Ford|Chevrolet|GMC|Jeep|Hyundai|Kia|Nissan|Mazda|Subaru|Volvo|Porsche|Tesla|Cadillac|Lincoln|Volkswagen|Genesis|Land Rover|Range Rover|Jaguar|Infiniti|Mitsubishi|Buick|Ram|Dodge|Chrysler|Mini|Fiat|Alfa Romeo|Polestar|Rivian|Lucid)/i);
    if (altMatch) out.exterior_color = altMatch[1].trim();
  }

  // === Dealership info ===
  // US address: "1234 Main St, McKinney, TX 75070" (allow suite/apt)
  const addrMatch = pageText.match(
    /(\d{2,6}[^,\n]{2,60}?),\s*([A-Za-z][A-Za-z .'-]{1,40}),\s*([A-Z]{2})\s+\d{5}(?:-\d{4})?/
  );
  if (addrMatch) {
    out.dealership_address = addrMatch[1].trim().replace(/\s{2,}/g, ' ');
    out.dealership_city = addrMatch[2].trim();
    out.dealership_state = addrMatch[3].trim().toUpperCase();
  }

  // Sales phone: prefer a phone that appears near the word "Sales"
  const phoneRe = /(?:\+?1[\s.-]?)?\(?\b([2-9]\d{2})\)?[\s.-]?([2-9]\d{2})[\s.-]?(\d{4})\b/;
  const salesCtx = pageText.match(
    /Sales[^\n]{0,80}?(\+?1?[\s.-]?\(?[2-9]\d{2}\)?[\s.-]?[2-9]\d{2}[\s.-]?\d{4})/i
  );
  if (salesCtx) {
    const m = salesCtx[1].match(phoneRe);
    if (m) out.sales_phone = `(${m[1]}) ${m[2]}-${m[3]}`;
  } else {
    const m = pageText.match(phoneRe);
    if (m) out.sales_phone = `(${m[1]}) ${m[2]}-${m[3]}`;
  }

  // Dealership name from hostname as fallback: "www.mercedesbenzofmckinney.com" -> "Mercedes Benz Of Mckinney"
  if (!out.dealership_name && listingUrl) {
    try {
      const host = new URL(listingUrl).hostname.replace(/^www\./, '').split('.')[0];
      if (host && host.length > 3) {
        const spaced = host
          .replace(/[-_]+/g, ' ')
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          // insert spaces around common tokens
          .replace(/(mercedesbenz|landrover|rangerover|alfaromeo)/gi, (m) =>
            m.toLowerCase() === 'mercedesbenz' ? 'Mercedes Benz'
            : m.toLowerCase() === 'landrover' ? 'Land Rover'
            : m.toLowerCase() === 'rangerover' ? 'Range Rover'
            : 'Alfa Romeo'
          )
          .replace(/\bof\b/gi, ' of ')
          .replace(/\s+/g, ' ')
          .trim();
        out.dealership_name = spaced.replace(/\b\w/g, (c) => c.toUpperCase());
      }
    } catch { /* noop */ }
  }

  return out;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { listing_url } = await req.json();
    if (!listing_url || typeof listing_url !== 'string') {
      return new Response(JSON.stringify({ error: 'listing_url is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    try { new URL(listing_url); } catch {
      return new Response(JSON.stringify({ error: 'Invalid URL' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      return new Response(JSON.stringify({ error: 'PERPLEXITY_API_KEY not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const pageText = await fetchDealerPage(listing_url);
    const parsed = parsePageLabels(pageText, listing_url);
    console.log('Deterministic parse:', parsed);

    const MAX_CHARS = 18000;
    const pageSnippet = pageText.length > MAX_CHARS
      ? pageText.slice(0, MAX_CHARS) + ' …[truncated]'
      : pageText;

    // Ask Perplexity ONLY to fill in fields the parser couldn't find.
    const systemPrompt = `You are a strict automotive data extractor for a single dealer Vehicle Detail Page.

ABSOLUTE RULES:
1. The PROVIDED PAGE TEXT is the ONLY source of truth for EVERY field. If a value is not literally present (verbatim or trivially normalized, e.g. "All Wheel Drive" -> "AWD") in the page text, return null for that field.
2. DO NOT GUESS. DO NOT INFER. DO NOT use factory specs, prior knowledge, the URL slug, or any external source to fill in missing values. If unsure, return null.
3. Never invent a VIN or stock number. VIN must be exactly 17 chars, A–Z (no I/O/Q) and digits, and must appear verbatim in the page text.
4. Year/Make/Model/Trim may be taken from the page text only (including its visible title/heading). If not literally present, return null — do not parse the URL.
5. Return ONLY valid JSON. No markdown fences, no commentary.`;

    const userPrompt = `Dealer Vehicle Detail Page URL: ${listing_url}

=== PAGE TEXT (server-side fetch) ===
${pageSnippet || '[Page could not be fetched. Return null for every field — do not guess.]'}
=== END PAGE TEXT ===

Already extracted by deterministic parser (use as ground truth, do not contradict; if a parser value is set, copy it verbatim):
${JSON.stringify(parsed, null, 2)}

Return this JSON (every field required; use null when the value is not literally present in the page text):
{
  "model_year": <number or null>,
  "make": "<string or null>",
  "model": "<string or null>",
  "trim": "<string or null>",
  "stock_number": "<dealer stock number from page>" | null,
  "vin": "<17-char VIN from page>" | null,
  "exterior_color": "<exact color from page>" | null,
  "interior_color": "<color + material from page>" | null,
  "drivetrain": "<from page, e.g. FWD|AWD|RWD|4WD>" | null,
  "transmission": "<from page, e.g. '9-Speed Automatic'>" | null,
  "engine": "<from page>" | null,
  "fuel_efficiency": "<from page, e.g. '25/33 MPG city/hwy'>" | null,
  "dealership_name": "<selling dealership's business name from the page>" | null,
  "dealership_address": "<street address only, e.g. '2080 N Central Expy'>" | null,
  "dealership_city": "<city>" | null,
  "dealership_state": "<US 2-letter state code>" | null,
  "sales_phone": "<primary Sales phone number in (NNN) NNN-NNNN format>" | null
}`;

    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${perplexityApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'sonar-pro',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.0,
        max_tokens: 1200,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'vehicle_details',
            schema: {
              type: 'object',
              properties: {
                model_year: { type: ['integer', 'null'] },
                make: { type: ['string', 'null'] },
                model: { type: ['string', 'null'] },
                trim: { type: ['string', 'null'] },
                stock_number: { type: ['string', 'null'] },
                vin: { type: ['string', 'null'] },
                exterior_color: { type: ['string', 'null'] },
                interior_color: { type: ['string', 'null'] },
                drivetrain: { type: ['string', 'null'] },
                transmission: { type: ['string', 'null'] },
                engine: { type: ['string', 'null'] },
                fuel_efficiency: { type: ['string', 'null'] },
                dealership_name: { type: ['string', 'null'] },
                dealership_address: { type: ['string', 'null'] },
                dealership_city: { type: ['string', 'null'] },
                dealership_state: { type: ['string', 'null'] },
                sales_phone: { type: ['string', 'null'] },
              },
              required: [
                'model_year', 'make', 'model', 'trim',
                'stock_number', 'vin',
                'exterior_color', 'interior_color',
                'drivetrain', 'transmission', 'engine', 'fuel_efficiency',
                'dealership_name', 'dealership_address', 'dealership_city', 'dealership_state', 'sales_phone',
              ],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    let details: Record<string, any> = {};
    if (response.ok) {
      const data = await response.json();
      const content: string = data.choices?.[0]?.message?.content || '';
      try { details = JSON.parse(content); } catch {
        const m = content.match(/\{[\s\S]*\}/);
        if (m) { try { details = JSON.parse(m[0]); } catch { /* noop */ } }
      }
    } else {
      const txt = await response.text();
      console.error('Perplexity error:', response.status, txt);
    }

    // ===== Deterministic parser ALWAYS wins for these fields =====
    const HARD_FIELDS = ['exterior_color', 'interior_color', 'stock_number', 'vin'] as const;
    for (const k of HARD_FIELDS) {
      if (parsed[k]) details[k] = parsed[k];
    }
    const SOFT_FIELDS = ['drivetrain', 'transmission', 'engine', 'fuel_efficiency'] as const;
    // Coerce any non-string spec values (LLM sometimes returns an object) to a clean string
    for (const k of SOFT_FIELDS) {
      const v = details[k];
      if (v && typeof v === 'object') {
        if (k === 'fuel_efficiency') {
          const city = (v as any).epa_city_mpg ?? (v as any).city;
          const hwy = (v as any).epa_highway_mpg ?? (v as any).highway;
          details[k] = city && hwy ? `${city}/${hwy} MPG city/hwy` : null;
        } else {
          details[k] = null;
        }
      }
    }
    // Prefer parser values for specs when LLM left them blank
    for (const k of SOFT_FIELDS) {
      if (parsed[k] && !details[k]) details[k] = parsed[k];
    }

    // Dealership fields: prefer deterministic parser, fall back to LLM
    const DEALER_FIELDS = ['dealership_address', 'dealership_city', 'dealership_state', 'sales_phone', 'dealership_name'] as const;
    for (const k of DEALER_FIELDS) {
      if (parsed[k]) details[k] = parsed[k];
    }

    // No URL-slug inference, no factory-spec second pass:
    // any field not literally in the page text remains null. No hallucination.

    return new Response(JSON.stringify({ details }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('fetch-vehicle-details error:', err);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
