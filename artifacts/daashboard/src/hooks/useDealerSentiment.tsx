import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isAiAvailabilityError } from "@/lib/aiAvailability";

export interface ReviewSnippet {
  text: string;
  source: string;
  summary: string;
  date?: string;
}

export interface PlatformRating {
  name: string;
  rating: number;
  review_count?: number | null;
}

export interface DealerSentiment {
  id: string;
  vehicle_profile_id: string;
  dealership_name: string;
  dealership_location: string | null;
  overall_rating: number | null;
  platform_ratings: PlatformRating[];
  positive_reviews: ReviewSnippet[];
  negative_reviews: ReviewSnippet[];
  updated_at: string;
}

const normalizeReviews = (reviews: any): ReviewSnippet[] => {
  if (!Array.isArray(reviews)) return [];

  return reviews
    .filter(Boolean)
    .map((review) => ({
      text: typeof review?.text === "string" ? review.text : "",
      source: typeof review?.source === "string" ? review.source : "Unknown source",
      summary: typeof review?.summary === "string" ? review.summary : "",
      date: typeof review?.date === "string" && review.date.trim() ? review.date.trim() : "Date unavailable",
    }))
    .filter((review) => review.text);
};

const normalizeSentiment = (data: any): DealerSentiment => {
  let platformRatings: PlatformRating[] = Array.isArray(data.platform_ratings)
    ? data.platform_ratings
    : [];
  // Backward compat with legacy hardcoded columns
  if (platformRatings.length === 0) {
    const legacy: Array<[string, number | null | undefined]> = [
      ["Google", data.google_rating],
      ["Cars.com", data.cars_com_rating],
      ["AutoTrader", data.autotrader_rating],
      ["Edmunds", data.edmunds_rating],
      ["CarEdge", data.caredge_rating],
    ];
    platformRatings = legacy
      .filter(([, r]) => typeof r === "number")
      .map(([name, rating]) => ({ name, rating: rating as number }));
  }
  return {
    ...data,
    platform_ratings: platformRatings,
    positive_reviews: normalizeReviews(data.positive_reviews),
    negative_reviews: normalizeReviews(data.negative_reviews),
  } as DealerSentiment;
};

export const useDealerSentiment = (vehicleProfileId: string | undefined) => {
  const [sentiment, setSentiment] = useState<DealerSentiment | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<unknown>(null);

  const fetchCached = async () => {
    if (!vehicleProfileId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("dealer_sentiment_cache")
        .select("*")
        .eq("vehicle_profile_id", vehicleProfileId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setSentiment(normalizeSentiment(data));
      }
    } catch (err) {
      console.error("Error fetching cached sentiment:", err);
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async (dealershipName: string, dealershipLocation?: string) => {
    if (!vehicleProfileId || !dealershipName) {
      toast.error("Dealership name is required");
      return;
    }

    setAvailabilityError(null);
    setSearching(true);
    try {
      const { data: fnData, error: fnError } = await supabase.functions.invoke("dealer-sentiment", {
        body: {
          dealership_name: dealershipName,
          dealership_location: dealershipLocation || null,
        },
      });

      if (fnError) throw fnError;
      if (fnData?.error) throw new Error(fnData.error);

      // Build platform_ratings array — prefer the new array from the function,
      // otherwise fall back to legacy hardcoded fields if present.
      let platformRatings: PlatformRating[] = Array.isArray(fnData.platform_ratings)
        ? fnData.platform_ratings.filter((p: any) => p && typeof p.rating === "number")
        : [];
      if (platformRatings.length === 0) {
        const legacy: Array<[string, number | null]> = [
          ["Google", fnData.google_rating],
          ["Cars.com", fnData.cars_com_rating],
          ["AutoTrader", fnData.autotrader_rating],
          ["Edmunds", fnData.edmunds_rating],
          ["CarEdge", fnData.caredge_rating],
        ];
        platformRatings = legacy
          .filter(([, r]) => typeof r === "number")
          .map(([name, rating]) => ({ name, rating: rating as number }));
      }

      // Upsert into cache
      const record = {
        vehicle_profile_id: vehicleProfileId,
        dealership_name: dealershipName,
        dealership_location: dealershipLocation || null,
        overall_rating: fnData.overall_rating,
        platform_ratings: platformRatings,
        positive_reviews: normalizeReviews(fnData.positive_reviews),
        negative_reviews: normalizeReviews(fnData.negative_reviews),
        raw_response: JSON.stringify(fnData),
        updated_at: new Date().toISOString(),
      };

      // Delete old cache for this vehicle profile
      await supabase
        .from("dealer_sentiment_cache")
        .delete()
        .eq("vehicle_profile_id", vehicleProfileId);

      const { data: inserted, error: insertErr } = await supabase
        .from("dealer_sentiment_cache")
        .insert([record] as any)
        .select()
        .single();

      if (insertErr) throw insertErr;

      setSentiment(normalizeSentiment(inserted));

      toast.success("Dealer sentiment analysis complete");
    } catch (err) {
      console.error("Sentiment analysis error:", err);
      if (isAiAvailabilityError(err)) {
        setAvailabilityError(err);
        return;
      }
      toast.error("Failed to analyze dealer sentiment");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    fetchCached();
  }, [vehicleProfileId]);

  return {
    sentiment,
    loading,
    searching,
    availabilityError,
    runAnalysis,
    refetch: fetchCached,
  };
};
