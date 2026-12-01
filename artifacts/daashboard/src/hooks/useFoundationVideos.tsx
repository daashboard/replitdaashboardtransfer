import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface FoundationVideo {
  id: string;
  tiktok_url: string;
  title: string;
  category: string;
  sort_order: number;
  transcript: string | null;
  created_at: string;
  updated_at: string;
}


export const FOUNDATION_CATEGORIES = [
  { key: "foundation", label: "Foundation", description: "Understanding dealer pricing and profit structures" },
  { key: "research", label: "Research Phase", description: "Inventory types and market conditions" },
  { key: "first-contact", label: "First Contact", description: "Initial dealer interaction" },
  { key: "negotiation", label: "Negotiation Phase", description: "Price negotiation and trade-in tactics" },
  { key: "financing", label: "Financing Phase", description: "Understanding loan mechanics" },
  { key: "fi-office", label: "F&I Office", description: "Products and post-sale tactics" },
] as const;

export type FoundationCategory = typeof FOUNDATION_CATEGORIES[number]["key"];

export function useFoundationVideos() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["foundation-videos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("foundation_videos")
        .select("*")
        .order("category")
        .order("sort_order");

      if (error) throw error;
      return data as FoundationVideo[];
    },
  });

  const addVideo = useMutation({
    mutationFn: async (video: { tiktok_url: string; title: string; category: string; sort_order?: number }) => {
      const { data, error } = await supabase
        .from("foundation_videos")
        .insert(video)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foundation-videos"] });
      toast({ title: "Video added successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add video", description: error.message, variant: "destructive" });
    },
  });

  const updateVideoUrl = useMutation({
    mutationFn: async ({ id, tiktok_url }: { id: string; tiktok_url: string }) => {
      const { error } = await supabase
        .from("foundation_videos")
        .update({ tiktok_url })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foundation-videos"] });
      toast({ title: "Video URL updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update URL", description: error.message, variant: "destructive" });
    },
  });

  const updateTranscript = useMutation({
    mutationFn: async ({ id, transcript }: { id: string; transcript: string }) => {
      const { error } = await supabase
        .from("foundation_videos")
        .update({ transcript: transcript.trim() || null })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foundation-videos"] });
      toast({ title: "Transcript saved" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to save transcript", description: error.message, variant: "destructive" });
    },
  });


  const deleteVideo = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("foundation_videos")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["foundation-videos"] });
      toast({ title: "Video removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to remove video", description: error.message, variant: "destructive" });
    },
  });

  const videosByCategory = FOUNDATION_CATEGORIES.map((cat) => ({
    ...cat,
    videos: videos.filter((v) => v.category === cat.key),
  }));

  return {
    videos,
    videosByCategory,
    isLoading,
    updateVideoUrl,
    updateTranscript,

    addVideo,
    deleteVideo,
  };
}
