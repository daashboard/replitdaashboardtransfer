import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { useFoundationVideos } from "@/hooks/useFoundationVideos";
import { VideoCategorySection } from "@/components/foundations/VideoCategorySection";
import { Skeleton } from "@/components/ui/skeleton";
import { Video } from "lucide-react";

const Foundations = () => {
  const { videosByCategory, isLoading } = useFoundationVideos();

  const hasAnyVideos = videosByCategory.some((cat) => cat.videos.length > 0);

  return (
    <AdaptiveLayout>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Foundations</h1>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="w-full h-32 rounded-xl" />
              ))}
            </div>

          ) : !hasAnyVideos ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Video className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h2 className="text-lg font-medium text-foreground">No videos yet</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Check back soon for video lessons on the car buying process.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {videosByCategory.map((cat) => (
                <VideoCategorySection
                  key={cat.key}
                  label={cat.label}
                  description={cat.description}
                  videos={cat.videos}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </AdaptiveLayout>
  );
};

export default Foundations;
