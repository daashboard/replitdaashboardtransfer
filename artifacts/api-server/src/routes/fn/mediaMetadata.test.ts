import { describe, expect, it } from "vitest";
import {
  isAllowedTikTokUrl,
  isCanonicalTikTokVideoUrl,
  youtubeMetadataRequestSchema,
} from "./mediaMetadata";

describe("media metadata validation", () => {
  it("accepts YouTube IDs and supported URLs", () => {
    expect(youtubeMetadataRequestSchema.safeParse({ videoId: "dQw4w9WgXcQ" }).success).toBe(true);
    expect(
      youtubeMetadataRequestSchema.safeParse({
        videoId: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      }).success,
    ).toBe(true);
  });

  it("accepts URL syntax and leaves host validation to the handler", () => {
    expect(
      youtubeMetadataRequestSchema.safeParse({ videoId: "https://example.com/video" }).success,
    ).toBe(true);
    expect(youtubeMetadataRequestSchema.safeParse({ videoId: "not a URL" }).success).toBe(false);
    expect(isCanonicalTikTokVideoUrl("https://example.com/@user/video/123")).toBe(false);
  });

  it("allows only TikTok hosts and canonical video paths", () => {
    expect(isAllowedTikTokUrl("https://www.tiktok.com/t/abc")).toBe(true);
    expect(isAllowedTikTokUrl("https://tiktok.com/@user/video/123456")).toBe(true);
    expect(isAllowedTikTokUrl("https://tiktok.com.evil.example/@user/video/123")).toBe(false);
    expect(isCanonicalTikTokVideoUrl("https://www.tiktok.com/@user/video/123456")).toBe(true);
    expect(isCanonicalTikTokVideoUrl("https://www.tiktok.com/t/abc")).toBe(false);
  });
});