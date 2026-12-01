import { ExternalLink } from "lucide-react";
import type { FoundationVideo } from "@/hooks/useFoundationVideos";

interface VideoCategorySectionProps {
  label: string;
  description: string;
  videos: FoundationVideo[];
}

export function VideoCategorySection({
  label,
  description,
  videos,
}: VideoCategorySectionProps) {
  if (videos.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-foreground">{label}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-4">
        {videos.map((video) => (
          <article key={video.id} className="glass-card p-5 space-y-3">
            <h3 className="text-base font-semibold text-foreground leading-snug">
              {video.title}
            </h3>
            {video.transcript ? (
              <div className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                {video.transcript
                  .split(/\n{2,}/)
                  .map((para, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}
              </div>
            ) : (
              <p className="text-sm italic text-muted-foreground" role="status">
                No transcript is available for this video yet.
              </p>
            )}
            <a
              href={video.tiktok_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Watch on TikTok
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
