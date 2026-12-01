import { createClient } from "https://esm.sh/@supabase/supabase-js@2.87.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface VehicleToTrack {
  id: string;
  vin: string | null;
  listing_url: string | null;
  dealership_name: string | null;
  dealership_state: string | null;
  make: string | null;
  model: string | null;
  model_year: number | null;
}

async function scrapeDealerListing(
  listingUrl: string,
  perplexityApiKey: string
): Promise<{
  listing_url: string | null;
  msrp: number | null;
  rebates_total: number | null;
  discounts_total: number | null;
  selling_price: number | null;
  disclaimer_text: string | null;
  price_breakdown: Record<string, unknown>;
  is_listed: boolean;
}> {
  const prompt = `Visit this exact dealer listing page: ${listingUrl}

Extract pricing details for the vehicle on this page. Return ONLY valid JSON in this format:
{
  "is_listed": true/false,
  "listing_url": "${listingUrl}",
  "msrp": number or null,
  "selling_price": number or null,
  "rebates": [{"name": "rebate name", "amount": number}],
  "discounts": [{"name": "discount name", "amount": number}],
  "disclaimer_text": "any disclaimer or fine print text found on the listing",
  "other_fees": [{"name": "fee name", "amount": number}]
}

CRITICAL RULES for is_listed:
- Set is_listed = true if the page loads and shows ANY vehicle information (title, photos, specs, or pricing), even if some prices are missing or behind a "call for price" / "unlock pricing" prompt.
- Only set is_listed = false if the page clearly returns a 404, "vehicle sold", "no longer available", redirect to inventory search, or an error page.
- If you cannot determine pricing but the listing page still exists, keep is_listed = true and set price fields to null.
- Never guess is_listed = false just because you can't extract a number.

Return ONLY the JSON object, no markdown, no commentary.`;

  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${perplexityApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar',
      messages: [
        { role: 'system', content: 'You are a vehicle pricing researcher. Return only valid JSON. Visit the provided dealer listing URL directly. Default to is_listed=true unless the page is clearly gone (404, sold, redirected).' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    console.error('Perplexity API error:', response.status, await response.text());
    return {
      listing_url: listingUrl, msrp: null, rebates_total: null,
      discounts_total: null, selling_price: null, disclaimer_text: null,
      price_breakdown: {}, is_listed: true,
    };
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';

  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');

    const parsed = JSON.parse(jsonMatch[0]);

    const rebates = parsed.rebates || [];
    const discounts = parsed.discounts || [];
    const rebatesTotal = rebates.reduce((sum: number, r: { amount: number }) => sum + (r.amount || 0), 0);
    const discountsTotal = discounts.reduce((sum: number, d: { amount: number }) => sum + (d.amount || 0), 0);

    return {
      listing_url: listingUrl,
      msrp: parsed.msrp || null,
      rebates_total: rebatesTotal || null,
      discounts_total: discountsTotal || null,
      selling_price: parsed.selling_price || null,
      disclaimer_text: parsed.disclaimer_text || null,
      price_breakdown: {
        msrp: parsed.msrp,
        rebates,
        discounts,
        other_fees: parsed.other_fees || [],
        selling_price: parsed.selling_price,
        citations: data.citations || [],
      },
      is_listed: parsed.is_listed === false ? false : true,
    };
  } catch (e) {
    console.error('Failed to parse Perplexity response:', e, content);
    return {
      listing_url: listingUrl, msrp: null, rebates_total: null,
      discounts_total: null, selling_price: null, disclaimer_text: content,
      price_breakdown: { raw_response: content }, is_listed: true,
    };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');

    if (!perplexityApiKey) {
      return new Response(
        JSON.stringify({ error: 'PERPLEXITY_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let vehicleProfileId: string | null = null;
    let isManualSearch = false;
    try {
      const body = await req.json();
      vehicleProfileId = body?.vehicle_profile_id || null;
      isManualSearch = !!vehicleProfileId;
    } catch {
      // No body - scheduled run
    }

    let vehicles: VehicleToTrack[] = [];

    if (vehicleProfileId) {
      // Manual search: don't require vin_tracking_enabled
      const query = supabase
        .from('vehicle_profiles')
        .select('id, vin, listing_url, dealership_name, dealership_state, make, model, model_year, vin_tracking_enabled')
        .eq('id', vehicleProfileId)
        .not('listing_url', 'is', null)
        .single();

      const { data, error } = await query;

      if (error || !data) {
        return new Response(
          JSON.stringify({ error: 'Vehicle not found or listing URL missing' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      vehicles = [data as VehicleToTrack];
    } else {
      const { data, error } = await supabase
        .from('vehicle_profiles')
        .select('id, vin, listing_url, dealership_name, dealership_state, make, model, model_year')
        .eq('vin_tracking_enabled', true)
        .not('listing_url', 'is', null);

      if (error) {
        console.error('Error fetching vehicles:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch vehicles' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      vehicles = (data || []) as VehicleToTrack[];
    }

    console.log(`Processing ${vehicles.length} vehicles for VIN price tracking`);

    const results = [];

    for (const vehicle of vehicles) {
      if (!vehicle.listing_url) {
        console.log(`Skipping vehicle ${vehicle.id} - no listing URL`);
        continue;
      }

      const { data: lastCapture } = await supabase
        .from('vin_price_captures')
        .select('is_listed')
        .eq('vehicle_profile_id', vehicle.id)
        .order('captured_at', { ascending: false })
        .limit(1)
        .single();

      if (!isManualSearch && lastCapture && !lastCapture.is_listed) {
        console.log(`Skipping vehicle ${vehicle.id} - no longer listed`);
        await supabase
          .from('vehicle_profiles')
          .update({ vin_tracking_enabled: false })
          .eq('id', vehicle.id);
        continue;
      }

      const priceData = await scrapeDealerListing(
        vehicle.listing_url,
        perplexityApiKey
      );

      const { error: insertError } = await supabase
        .from('vin_price_captures')
        .insert({
          vehicle_profile_id: vehicle.id,
          vin: vehicle.vin || 'N/A',
          listing_url: priceData.listing_url,
          msrp: priceData.msrp,
          rebates_total: priceData.rebates_total,
          discounts_total: priceData.discounts_total,
          selling_price: priceData.selling_price,
          disclaimer_text: priceData.disclaimer_text,
          price_breakdown: priceData.price_breakdown,
          is_listed: priceData.is_listed,
          captured_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error(`Error inserting capture for vehicle ${vehicle.id}:`, insertError);
      } else {
        results.push({ vehicle_id: vehicle.id, ...priceData });
      }

      if (!priceData.is_listed) {
        await supabase
          .from('vehicle_profiles')
          .update({ vin_tracking_enabled: false })
          .eq('id', vehicle.id);
      }
    }

    return new Response(
      JSON.stringify({ processed: vehicles.length, results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('VIN price tracker error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
