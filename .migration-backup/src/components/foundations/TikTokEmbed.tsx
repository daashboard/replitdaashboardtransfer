import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface TikTokEmbedProps {
  videoUrl: string;
}

const LOAD_TIMEOUT_MS = 12_000;
const MIN_SKELETON_MS = 1_000;

function extractVideoId(url: string): string | null {
  const match =
    url.match(/\/video\/(\d+)/) ||
    url.match(/\/v\/(\d+)/) ||
    url.match(/(\d{15,})/);
  return match ? match[1] : null;
}

function isShortUrl(url: string): boolean {
  return /^https?:\/\/(www\.)?tiktok\.com\/t\/[A-Za-z0-9]+\/?$/.test(url);
}

function Fallback({ videoUrl, shortUrl }: { videoUrl: string; shortUrl: boolean }) {
  return (
    <div className="w-full max-w-[325px] mx-auto rounded-xl border border-border bg-muted/40 p-6 text-center min-h-[400px] flex flex-col items-center justify-center gap-3">
      <AlertCircle className="h-8 w-8 text-muted-foreground" />
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          {shortUrl ? "Short TikTok links can’t be embedded" : "Unable to load this TikTok video"}
        </p>
        <p className="text-xs text-muted-foreground">
          {shortUrl
            ? "Use the full video URL (e.g., tiktok.com/@user/video/1234567890)."
            : "The video may be unavailable or the URL format is unsupported."}
        </p>
      </div>
      <a
        href={videoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-primary hover:underline inline-block"
      >
        Watch on TikTok →
      </a>
    </div>
  );
}

function SkeletonOverlay() {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl border border-border bg-muted/60 w-full max-w-[325px] h-[580px] mx-auto">
      <Skeleton className="w-full h-full rounded-xl absolute inset-0" />
      <div className="relative z-10 flex flex-col items-center gap-2 p-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-sm font-medium text-muted-foreground">Loading video…</span>
      </div>
    </div>
  );
}

export function TikTokEmbed({ videoUrl }: TikTokEmbedProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [loadStartedAt] = useState(() => Date.now());
  const videoId = useMemo(() => extractVideoId(videoUrl), [videoUrl]);
  const shortUrl = useMemo(() => isShortUrl(videoUrl), [videoUrl]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);

    if (shortUrl) {
      // Short links cannot be embedded; show skeleton briefly then fallback.
      timeoutRef.current = setTimeout(() => {
        setHasError(true);
        setIsLoading(false);
      }, MIN_SKELETON_MS);
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }

    timeoutRef.current = setTimeout(() => {
      setHasError(true);
      setIsLoading(false);
    }, LOAD_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [videoId, videoUrl, shortUrl]);

  const handleLoad = () => {
    if (!videoId) return;
    const elapsed = Date.now() - loadStartedAt;
    const remaining = Math.max(0, MIN_SKELETON_MS - elapsed);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (remaining > 0) {
      timeoutRef.current = setTimeout(() => {
        setIsLoading(false);
        setHasError(false);
      }, remaining);
    } else {
      setIsLoading(false);
      setHasError(false);
    }
  };

  if (hasError) {
    return <Fallback videoUrl={videoUrl} shortUrl={shortUrl} />;
  }

  return (
    <div className="relative flex justify-center min-h-[580px] rounded-xl overflow-hidden">
      {isLoading && <SkeletonOverlay />}
      {videoId && (
        <iframe
          src={`https://www.tiktok.com/embed/v2/${videoId}`}
          title="TikTok video"
          loading="lazy"
          allow="encrypted-media; fullscreen; picture-in-picture"
          onLoad={handleLoad}
          className="w-full max-w-[325px] h-[580px] rounded-xl border border-border bg-background"
        />
      )}
    </div>
  );
}

