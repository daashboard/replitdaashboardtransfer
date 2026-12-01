import { Star, ThumbsUp, ThumbsDown, RefreshCw, TrendingUp, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDealerSentiment, ReviewSnippet } from "@/hooks/useDealerSentiment";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { AiAvailabilityNotice } from "./AiAvailabilityNotice";

interface Props {
  vehicleProfileId: string;
  dealershipName: string | null;
  dealershipAddress: string | null;
  dealershipCity: string | null;
  dealershipState: string | null;
}

const StarRating = ({ rating, size = "md" }: { rating: number | null; size?: "sm" | "md" | "lg" }) => {
  if (rating === null || rating === undefined) return <span className="text-xs text-muted-foreground">N/A</span>;
  const sizeClass = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3 w-3";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${sizeClass} ${
            i <= Math.round(rating)
              ? "fill-yellow-400 text-yellow-400"
              : i - 0.5 <= rating
              ? "fill-yellow-400/50 text-yellow-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
      <span className={`ml-1 font-semibold ${size === "lg" ? "text-lg" : "text-sm"}`}>
        {rating.toFixed(1)}
      </span>
    </div>
  );
};

const PlatformRating = ({ name, rating }: { name: string; rating: number | null }) => (
  <div className="flex items-center justify-between py-1.5">
    <span className="text-xs text-muted-foreground">{name}</span>
    <StarRating rating={rating} size="sm" />
  </div>
);

const ReviewCard = ({ review, type }: { review: ReviewSnippet; type: "positive" | "negative" }) => (
  <div className={`p-3 rounded-lg border ${
    type === "positive" ? "border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20" : "border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20"
  }`}>
    <p className="text-xs leading-relaxed mb-1.5">"{review.text}"</p>
    <p className={`text-[10px] font-medium ${
      type === "positive" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
    }`}>
      — {review.source}
    </p>
  </div>
);

const SearchingOverlay = () => (
  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm rounded-xl">
    <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
    <p className="text-sm font-medium text-foreground">Analyzing dealer reputation...</p>
    <p className="text-xs text-muted-foreground mt-1">This may take 10–20 seconds</p>
  </div>
);

export const DealerSentimentDashboard = ({ vehicleProfileId, dealershipName, dealershipAddress, dealershipCity, dealershipState }: Props) => {
  const location = [dealershipCity, dealershipState].filter(Boolean).join(", ");
  const fullAddress = [dealershipAddress, dealershipCity, dealershipState].filter(Boolean).join(", ");
  const { sentiment, loading, searching, availabilityError, runAnalysis } = useDealerSentiment(vehicleProfileId);

  const handleAnalyze = () => {
    if (!dealershipName) return;
    runAnalysis(dealershipName, location || undefined);
  };

  if (!dealershipName) {
    return (
      <div className="text-center py-6">
        <Search className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Add a dealership name to your vehicle profile to run a sentiment analysis.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!sentiment) {
    return (
      <div className="relative text-center py-6 space-y-3">
        {searching && <SearchingOverlay />}
        <TrendingUp className="h-8 w-8 text-muted-foreground/40 mx-auto" />
        <div>
          <p className="text-sm font-medium mb-1">No sentiment data yet</p>
          <p className="text-xs text-muted-foreground mb-3">
            Run a live search to analyze <span className="font-medium">{dealershipName}</span>'s reputation across Google, Cars.com, AutoTrader, Edmunds, and CarEdge.
          </p>
        </div>
        {availabilityError !== null && (
          <AiAvailabilityNotice
            error={availabilityError}
            feature="Dealer Sentiment"
            onRetry={handleAnalyze}
            retrying={searching}
          />
        )}
        <Button onClick={handleAnalyze} disabled={searching} size="sm">
          {searching ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              Analyzing...
            </>
          ) : (
            <>
              <Search className="h-3.5 w-3.5 mr-1.5" />
              Run Sentiment Analysis
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="relative space-y-4">
      {searching && <SearchingOverlay />}
      {availabilityError !== null && (
        <AiAvailabilityNotice
          error={availabilityError}
          feature="Dealer Sentiment"
          onRetry={handleAnalyze}
          retrying={searching}
        />
      )}

      {/* Dealership Info & Overall Rating */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold">{dealershipName}</p>
          {fullAddress && (
            <p className="text-xs text-muted-foreground">{fullAddress}</p>
          )}
          <div className="pt-1">
            <p className="text-[10px] text-muted-foreground mb-0.5">Overall Dealer Sentiment</p>
            <StarRating rating={sentiment.overall_rating} size="lg" />
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleAnalyze} disabled={searching} className="h-8 shrink-0">
          {searching ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Refresh
            </>
          )}
        </Button>
      </div>

      {/* Platform Ratings */}
      <div className="border border-border rounded-lg p-3 space-y-0.5">
        <p className="text-xs font-semibold mb-1.5">Platform Ratings</p>
        {sentiment.platform_ratings.length === 0 ? (
          <p className="text-xs text-muted-foreground">No platform ratings found</p>
        ) : (
          sentiment.platform_ratings.map((p, i) => (
            <PlatformRating key={i} name={p.name} rating={p.rating} />
          ))
        )}
      </div>

      {/* Pros vs Cons Split View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Positive Reviews */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <ThumbsUp className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
            <p className="text-xs font-semibold text-green-700 dark:text-green-400">What Customers Love</p>
          </div>
          <div className="space-y-2">
            {sentiment.positive_reviews.map((r, i) => (
              <ReviewCard key={i} review={r} type="positive" />
            ))}
            {sentiment.positive_reviews.length === 0 && (
              <p className="text-xs text-muted-foreground">No positive reviews found</p>
            )}
          </div>
        </div>

        {/* Negative Reviews */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <ThumbsDown className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
            <p className="text-xs font-semibold text-red-700 dark:text-red-400">Common Complaints</p>
          </div>
          <div className="space-y-2">
            {sentiment.negative_reviews.map((r, i) => (
              <ReviewCard key={i} review={r} type="negative" />
            ))}
            {sentiment.negative_reviews.length === 0 && (
              <p className="text-xs text-muted-foreground">No negative reviews found</p>
            )}
          </div>
        </div>
      </div>

      {/* Last Updated */}
      <p className="text-[10px] text-muted-foreground text-right">
        Last updated {formatDistanceToNow(new Date(sentiment.updated_at), { addSuffix: true })}
      </p>
    </div>
  );
};
