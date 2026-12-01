import { useState } from "react";
import { z } from "zod";
import { Plus, Trash2, Video, Wand2, Loader2, Pencil, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useFoundationVideos, FOUNDATION_CATEGORIES } from "@/hooks/useFoundationVideos";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const videoSchema = z.object({
  tiktok_url: z
    .string()
    .trim()
    .url("Please enter a valid URL")
    .refine((url) => url.includes("tiktok.com"), "URL must be from TikTok"),
  title: z.string().trim().min(1, "Title is required").max(200, "Title must be under 200 characters"),
  category: z.string().min(1, "Category is required"),
});

export function FoundationVideosManager() {
  const { videosByCategory, isLoading, addVideo, deleteVideo, updateVideoUrl, updateTranscript } = useFoundationVideos();
  const [editing, setEditing] = useState<{ id: string; url: string } | null>(null);
  const [editingTranscript, setEditingTranscript] = useState<{ id: string; title: string; transcript: string } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isFixing, setIsFixing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();


  const shortLinkCount = videosByCategory.reduce(
    (sum, cat) =>
      sum +
      cat.videos.filter(
        (v) => /tiktok\.com\/t\//.test(v.tiktok_url) && !/\/video\/\d+/.test(v.tiktok_url),
      ).length,
    0,
  );

  const handleFixShortLinks = async () => {
    setIsFixing(true);
    try {
      const { data, error } = await supabase.functions.invoke("resolve-tiktok-links");
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      await queryClient.invalidateQueries({ queryKey: ["foundation-videos"] });
      toast({
        title: "Short links converted",
        description: `${data.updated} of ${data.shortLinks} link${data.shortLinks === 1 ? "" : "s"} updated to full video URLs${data.failed ? `, ${data.failed} could not be resolved` : ""}.`,
      });
    } catch (e) {
      toast({
        title: "Conversion failed",
        description: e instanceof Error ? e.message : "Could not resolve TikTok links.",
        variant: "destructive",
      });
    } finally {
      setIsFixing(false);
    }
  };

  const totalVideos = videosByCategory.reduce((sum, cat) => sum + cat.videos.length, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = videoSchema.safeParse({ tiktok_url: url, title, category });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    addVideo.mutate(
      { tiktok_url: result.data.tiktok_url, title: result.data.title, category: result.data.category },
      {
        onSuccess: () => {
          setUrl("");
          setTitle("");
          setCategory("");
          setDialogOpen(false);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{totalVideos} video{totalVideos !== 1 ? "s" : ""} total</p>
        <div className="flex items-center gap-2">
        {shortLinkCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleFixShortLinks}
            disabled={isFixing}
            className="h-8 gap-2 text-xs"
          >
            {isFixing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
            Convert {shortLinkCount} short link{shortLinkCount === 1 ? "" : "s"}
          </Button>
        )}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="icon" className="h-8 w-8" aria-label="Add video">
              <Plus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add TikTok Video</DialogTitle>
              <DialogDescription>
                Paste a TikTok video link and assign it to a category.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tiktok-url">TikTok URL</Label>
                <Input
                  id="tiktok-url"
                  placeholder="https://www.tiktok.com/@averageautoshopper/video/..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                {errors.tiktok_url && <p className="text-sm text-destructive">{errors.tiktok_url}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="video-title">Title</Label>
                <Input
                  id="video-title"
                  placeholder="Understanding MSRP vs Invoice Price"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={200}
                />
                {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {FOUNDATION_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.key} value={cat.key}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={addVideo.isPending} aria-label={addVideo.isPending ? "Adding video" : "Add video"}>
                {addVideo.isPending ? (
                  <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {totalVideos === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Video className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">No foundation videos yet.</p>
            <Button size="icon" onClick={() => setDialogOpen(true)} className="h-8 w-8" aria-label="Add your first video">
              <Plus className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {videosByCategory.map((cat) => {
            if (cat.videos.length === 0) return null;
            return (
              <div key={cat.key} className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">{cat.label}</h3>
                <div className="grid gap-2">
                  {cat.videos.map((video) => (
                    <Card key={video.id}>
                      <CardHeader className="py-3 px-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-sm truncate">{video.title}</CardTitle>
                            <CardDescription className="text-xs truncate">{video.tiktok_url}</CardDescription>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0"
                            aria-label="Edit transcript"
                            onClick={() =>
                              setEditingTranscript({
                                id: video.id,
                                title: video.title,
                                transcript: video.transcript ?? "",
                              })
                            }
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0"
                            aria-label="Edit video URL"
                            onClick={() => setEditing({ id: video.id, url: video.tiktok_url })}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                                <Trash2 className="h-3.5 w-3.5 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Video?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will remove "{video.title}" from the Foundations page.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteVideo.mutate(video.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit TikTok URL</DialogTitle>
            <DialogDescription>
              Use the full video URL (https://www.tiktok.com/@user/video/1234567890) so the embed can load.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={editing?.url ?? ""}
              onChange={(e) => setEditing((prev) => (prev ? { ...prev, url: e.target.value } : prev))}
              placeholder="https://www.tiktok.com/@averageautoshopper/video/..."
            />
            <Button
              className="w-full"
              disabled={updateVideoUrl.isPending || !editing?.url.trim()}
              onClick={() => {
                if (!editing) return;
                updateVideoUrl.mutate(
                  { id: editing.id, tiktok_url: editing.url.trim() },
                  { onSuccess: () => setEditing(null) },
                );
              }}
            >
              {updateVideoUrl.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save URL"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingTranscript} onOpenChange={(open) => !open && setEditingTranscript(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Transcript</DialogTitle>
            <DialogDescription>
              {editingTranscript?.title} — this text is shown on the Foundations page.
              Leave a blank line between paragraphs, or leave the field empty when no transcript is available.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              aria-label="Video transcript"
              rows={14}
              value={editingTranscript?.transcript ?? ""}
              onChange={(e) =>
                setEditingTranscript((prev) => (prev ? { ...prev, transcript: e.target.value } : prev))
              }
              placeholder="Paste or type the video transcript here…"
            />
            <Button
              className="w-full"
              disabled={updateTranscript.isPending}
              onClick={() => {
                if (!editingTranscript) return;
                updateTranscript.mutate(
                  { id: editingTranscript.id, transcript: editingTranscript.transcript },
                  { onSuccess: () => setEditingTranscript(null) },
                );
              }}
            >
              {updateTranscript.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Transcript"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
