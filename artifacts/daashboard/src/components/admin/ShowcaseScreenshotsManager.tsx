import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useShowcaseScreenshots, type ShowcaseScreenshot } from "@/hooks/useShowcaseScreenshots";
import { ShowcaseImageUploadButton } from "@/components/admin/ShowcaseImageUploadButton";
import { useSiteSetting } from "@/hooks/useSiteSettings";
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

export const SHOWCASE_DEFAULT_HEADING = "See your car-shopping command center in action";
export const SHOWCASE_DEFAULT_SUBHEADING = "From listing to out-the-door price, daashboard keeps your deal organized.";

export const ShowcaseScreenshotsManager = () => {
  const { screenshots, loading, refetch } = useShowcaseScreenshots({ includeInactive: true });
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCaption, setEditCaption] = useState("");

  const { value: heading, loading: headingLoading, update: updateHeading } =
    useSiteSetting<string>("showcase_heading", SHOWCASE_DEFAULT_HEADING);
  const { value: subheading, loading: subheadingLoading, update: updateSubheading } =
    useSiteSetting<string>("showcase_subheading", SHOWCASE_DEFAULT_SUBHEADING);
  const [headingDraft, setHeadingDraft] = useState("");
  const [subheadingDraft, setSubheadingDraft] = useState("");
  const [savingHeadings, setSavingHeadings] = useState(false);

  useEffect(() => {
    if (!headingLoading) setHeadingDraft(heading ?? "");
  }, [heading, headingLoading]);

  useEffect(() => {
    if (!subheadingLoading) setSubheadingDraft(subheading ?? "");
  }, [subheading, subheadingLoading]);

  const saveHeadings = async () => {
    setSavingHeadings(true);
    await Promise.all([updateHeading(headingDraft.trim()), updateSubheading(subheadingDraft.trim())]);
    setSavingHeadings(false);
    toast({ title: "Saved", description: "Carousel heading updated." });
  };


  const persistOrder = async (ordered: { id: string }[]) => {
    setBusy(true);
    await Promise.all(
      ordered.map((s, idx) =>
        supabase.from("showcase_screenshots").update({ sortOrder: idx }).eq("id", s.id)
      )
    );
    await refetch();
    setBusy(false);
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= screenshots.length) return;
    const next = [...screenshots];
    [next[index], next[target]] = [next[target], next[index]];
    persistOrder(next);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await supabase.from("showcase_screenshots").update({ isActive }).eq("id", id);
    refetch();
  };

  const remove = async (id: string) => {
    await supabase.from("showcase_screenshots").delete().eq("id", id);
    toast({ title: "Screenshot removed" });
    refetch();
  };

  const add = async () => {
    if (!newTitle.trim() || !newUrl.trim()) {
      toast({ title: "Title and image are required", variant: "destructive" });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("showcase_screenshots").insert({
      title: newTitle.trim(),
      caption: newCaption.trim() || null,
      imageUrl: newUrl.trim(),
      sortOrder: screenshots.length,
    });
    setBusy(false);
    if (error) {
      toast({ title: "Could not add screenshot", description: error.message, variant: "destructive" });
      return;
    }
    setNewTitle("");
    setNewCaption("");
    setNewUrl("");
    toast({ title: "Screenshot added" });
    refetch();
  };

  const startEdit = (shot: ShowcaseScreenshot) => {
    setEditingId(shot.id);
    setEditTitle(shot.title);
    setEditCaption(shot.caption ?? "");
  };

  const saveEdit = async (id: string) => {
    if (!editTitle.trim()) {
      toast({ title: "Heading is required", variant: "destructive" });
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("showcase_screenshots")
      .update({ title: editTitle.trim(), caption: editCaption.trim() || null })
      .eq("id", id);
    setBusy(false);
    if (error) {
      toast({ title: "Could not save", description: error.message, variant: "destructive" });
      return;
    }
    setEditingId(null);
    toast({ title: "Screenshot updated" });
    refetch();
  };

  const replaceImage = async (id: string, url: string) => {
    const { error } = await supabase.from("showcase_screenshots").update({ imageUrl: url }).eq("id", id);
    if (error) {
      toast({ title: "Could not replace image", description: error.message, variant: "destructive" });
      return;
    }
    await refetch();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Carousel Heading</CardTitle>
          <CardDescription>
            The heading and subheading shown above the showcase carousel on the sign-up page and
            homepage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="showcase-heading">Heading</Label>
            <Input
              id="showcase-heading"
              value={headingDraft}
              onChange={(e) => setHeadingDraft(e.target.value)}
              placeholder="Powerful tools for every car buyer"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="showcase-subheading">Subheading</Label>
            <Input
              id="showcase-subheading"
              value={subheadingDraft}
              onChange={(e) => setSubheadingDraft(e.target.value)}
              placeholder="The workspace that puts you in the driver's seat."
            />
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={saveHeadings} disabled={savingHeadings}>
              {savingHeadings && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sign-Up Showcase</CardTitle>
          <CardDescription>
            Reorder with the arrows — the top item shows first. Use the upload button to replace an
            image, and the pencil to edit its heading and subheading.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          ) : screenshots.length === 0 ? (
            <p className="text-sm text-muted-foreground">No screenshots yet.</p>
          ) : (
            screenshots.map((shot, index) => (
              <div key={shot.id} className="rounded-xl border border-border p-3 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={shot.imageUrl}
                    alt={shot.title}
                    className="h-16 w-12 rounded-md object-cover object-top border border-border"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {index + 1}. {shot.title}
                    </p>
                    {shot.caption && (
                      <p className="text-xs text-muted-foreground truncate">{shot.caption}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Switch
                      checked={shot.isActive}
                      onCheckedChange={(v) => toggleActive(shot.id, v)}
                      aria-label="Visible on sign-up page"
                    />
                    <ShowcaseImageUploadButton
                      size="icon"
                      variant="ghost"
                      onUploaded={(url) => replaceImage(shot.id, url)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => (editingId === shot.id ? setEditingId(null) : startEdit(shot))}
                      aria-label="Edit text"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={busy || index === 0}
                      onClick={() => move(index, -1)}
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={busy || index === screenshots.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Delete screenshot">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove this screenshot?</AlertDialogTitle>
                          <AlertDialogDescription>
                            "{shot.title}" will no longer appear on the sign-up page.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => remove(shot.id)}>Remove</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                {editingId === shot.id && (
                  <div className="space-y-3 border-t border-border pt-3">
                    <div className="space-y-1.5">
                      <Label htmlFor={`shot-title-${shot.id}`}>Heading</Label>
                      <Input
                        id={`shot-title-${shot.id}`}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Quick Access"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`shot-caption-${shot.id}`}>Subheading</Label>
                      <Input
                        id={`shot-caption-${shot.id}`}
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        placeholder="Every tool one tap away"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                      <Button size="sm" onClick={() => saveEdit(shot.id)} disabled={busy}>
                        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Save
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add a screenshot</CardTitle>
          <CardDescription>Upload an image from your device and give it a heading.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="shot-title">Heading</Label>
            <Input id="shot-title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Quick Access" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shot-caption">Subheading (optional)</Label>
            <Input id="shot-caption" value={newCaption} onChange={(e) => setNewCaption(e.target.value)} placeholder="Every tool one tap away" />
          </div>
          <div className="space-y-1.5">
            <Label>Image</Label>
            <div className="flex items-center gap-3">
              {newUrl ? (
                <img
                  src={newUrl}
                  alt="New screenshot preview"
                  className="h-16 w-12 rounded-md object-cover object-top border border-border"
                />
              ) : (
                <div className="h-16 w-12 rounded-md border border-dashed border-border" />
              )}
              <ShowcaseImageUploadButton
                onUploaded={(url) => setNewUrl(url)}
                label={newUrl ? "Replace image" : "Upload image"}
              />
              {newUrl && (
                <Button variant="ghost" size="sm" onClick={() => setNewUrl("")}>
                  Clear
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">PNG, JPG, or WebP (max 5MB)</p>
          </div>
          <Button onClick={add} disabled={busy} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Add screenshot
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
