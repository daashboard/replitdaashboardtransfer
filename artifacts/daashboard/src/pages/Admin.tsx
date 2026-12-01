import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { supabase } from "@/integrations/supabase/client";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Check, Loader2, Plus, Pencil, Trash2, Eye, EyeOff, Clock, WandSparkles } from "lucide-react";
import { BlogImageUpload } from "@/components/admin/BlogImageUpload";
import { BlogEditor } from "@/components/admin/BlogEditor";
import { FoundationVideosManager } from "@/components/admin/FoundationVideosManager";
import { BetaTestersManager } from "@/components/admin/BetaTestersManager";
import { BetaApplicationsManager } from "@/components/admin/BetaApplicationsManager";
import { ColorStyleGuide } from "@/components/admin/ColorStyleGuide";
import { ShowcaseScreenshotsManager } from "@/components/admin/ShowcaseScreenshotsManager";
import { PricingManager } from "@/components/admin/PricingManager";
import { AdminAccessManager } from "@/components/admin/AdminAccessManager";

import { useSiteSetting } from "@/hooks/useSiteSettings";
import { calculateReadTime } from "@/lib/blogUtils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: string | null;
  tags: string[] | null;
  featured_image: string | null;
  published: boolean | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const { toast } = useToast();
  const { value: showSignupCard, update: updateShowSignupCard } = useSiteSetting<boolean>("show_signup_card", true);
  const { value: showBetaSignupCard, update: updateShowBetaSignupCard } = useSiteSetting<boolean>("show_beta_signup_card", false);


  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [generatingMetadata, setGeneratingMetadata] = useState(false);
  const [metadataGenerated, setMetadataGenerated] = useState(false);
  const metadataRequestIdRef = useRef(0);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [published, setPublished] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/sign-in", { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!adminLoading && !isAdmin && user) {
      navigate("/");
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this page.",
        variant: "destructive",
      });
    }
  }, [isAdmin, adminLoading, user, navigate, toast]);

  useEffect(() => {
    if (isAdmin) {
      fetchPosts();
    }
  }, [isAdmin]);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (err) {
      console.error("Error fetching posts:", err);
      toast({
        title: "Error",
        description: "Failed to load blog posts.",
        variant: "destructive",
      });
    } finally {
      setLoadingPosts(false);
    }
  };

  const resetForm = () => {
    metadataRequestIdRef.current += 1;
    setTitle("");
    setSlug("");
    setExcerpt("");
    setContent("");
    setCategory("");
    setTags("");
    setFeaturedImage("");
    setPublished(false);
    setEditingPost(null);
    setGeneratingMetadata(false);
    setMetadataGenerated(false);
  };

  const openEditDialog = (post: BlogPost) => {
    setEditingPost(post);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt || "");
    setContent(post.content);
    setCategory(post.category || "");
    setTags(post.tags?.join(", ") || "");
    setFeaturedImage(post.featured_image || "");
    setPublished(post.published || false);
    setDialogOpen(true);
  };

  const openNewDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      metadataRequestIdRef.current += 1;
      setGeneratingMetadata(false);
      setMetadataGenerated(false);
    }
    setDialogOpen(open);
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!editingPost) {
      setSlug(generateSlug(value));
    }
  };

  const handleContentChange = (value: string) => {
    metadataRequestIdRef.current += 1;
    setContent(value);
    setGeneratingMetadata(false);
    setMetadataGenerated(false);
  };

  const handleGenerateMetadata = async () => {
    if (editingPost) return;
    if (!content.trim()) {
      toast({
        title: "Content required",
        description: "Add the blog post Markdown before generating metadata.",
        variant: "destructive",
      });
      return;
    }

    const requestId = metadataRequestIdRef.current + 1;
    metadataRequestIdRef.current = requestId;
    setGeneratingMetadata(true);
    setMetadataGenerated(false);
    try {
      const { data, error } = await supabase.functions.invoke("blog-metadata", {
        body: { markdown: content },
      });
      if (error) throw error;
      if (requestId !== metadataRequestIdRef.current) return;

      const generated = data as {
        title?: string;
        slug?: string;
        excerpt?: string;
        category?: string;
        tags?: string[];
      };
      if (
        !generated.title ||
        !generated.slug ||
        !generated.excerpt ||
        !generated.category ||
        !Array.isArray(generated.tags)
      ) {
        throw new Error("The metadata service returned an incomplete result.");
      }

      setTitle(generated.title);
      setSlug(generated.slug);
      setExcerpt(generated.excerpt);
      setCategory(generated.category);
      setTags(generated.tags.join(", "));
      setMetadataGenerated(true);
      toast({
        title: "Metadata generated",
        description: "Review the SEO, GEO, and AEO fields before saving.",
      });
    } catch (err: any) {
      if (requestId !== metadataRequestIdRef.current) return;
      console.error("Error generating blog metadata:", err);
      toast({
        title: "Could not generate metadata",
        description: err.message || "The metadata service is temporarily unavailable. Please try again.",
        variant: "destructive",
      });
    } finally {
      if (requestId === metadataRequestIdRef.current) {
        setGeneratingMetadata(false);
      }
    }
  };

  const handleSave = async () => {
    if (!title || !slug || !content) {
      toast({
        title: "Validation Error",
        description: "Title, slug, and content are required.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    const postData = {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      category: category || null,
      tags: tags ? tags.split(",").map((t) => t.trim()) : null,
      featured_image: featuredImage || null,
      published,
      published_at: published ? new Date().toISOString() : null,
    };

    try {
      if (editingPost) {
        const { error } = await supabase
          .from("blog_posts")
          .update(postData)
          .eq("id", editingPost.id);

        if (error) throw error;
        toast({ title: "Success", description: "Blog post updated." });
      } else {
        const { error } = await supabase.from("blog_posts").insert(postData);

        if (error) throw error;
        toast({ title: "Success", description: "Blog post created." });
      }

      setDialogOpen(false);
      resetForm();
      fetchPosts();
    } catch (err: any) {
      console.error("Error saving post:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to save blog post.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (postId: string) => {
    try {
      const { error } = await supabase
        .from("blog_posts")
        .delete()
        .eq("id", postId);

      if (error) throw error;
      toast({ title: "Success", description: "Blog post deleted." });
      fetchPosts();
    } catch (err: any) {
      console.error("Error deleting post:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to delete blog post.",
        variant: "destructive",
      });
    }
  };

  const togglePublish = async (post: BlogPost) => {
    try {
      const newPublished = !post.published;
      const { error } = await supabase
        .from("blog_posts")
        .update({
          published: newPublished,
          published_at: newPublished ? new Date().toISOString() : null,
        })
        .eq("id", post.id);

      if (error) throw error;
      toast({
        title: "Success",
        description: `Post ${newPublished ? "published" : "unpublished"}.`,
      });
      fetchPosts();
    } catch (err: any) {
      console.error("Error toggling publish:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to update post.",
        variant: "destructive",
      });
    }
  };

  if (authLoading || adminLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <AdaptiveLayout>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your content</p>
        </div>

        <Tabs defaultValue="blog" className="space-y-6">
          <div className="overflow-x-auto -mx-4 px-4 pb-1">
            <TabsList className="w-max">
              <TabsTrigger value="blog">Blog Posts</TabsTrigger>
              <TabsTrigger value="foundations">Foundation Videos</TabsTrigger>
              <TabsTrigger value="beta">Beta Tokens</TabsTrigger>
              <TabsTrigger value="applications">Beta Applications</TabsTrigger>
              <TabsTrigger value="pricing">Pricing Card</TabsTrigger>
              <TabsTrigger value="settings">Site Settings</TabsTrigger>
              <TabsTrigger value="showcase">Sign-Up Showcase</TabsTrigger>
              <TabsTrigger value="colors">Color Style Guide</TabsTrigger>
              <TabsTrigger value="access">Admin Access</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="pricing">
            <PricingManager />
          </TabsContent>

          <TabsContent value="showcase">
            <ShowcaseScreenshotsManager />
          </TabsContent>

          <TabsContent value="colors">
            <ColorStyleGuide />
          </TabsContent>

          <TabsContent value="access">
            <AdminAccessManager />
          </TabsContent>




          <TabsContent value="blog">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">{posts.length} post{posts.length !== 1 ? "s" : ""}</p>
              <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={openNewDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingPost ? "Edit Blog Post" : "Create New Blog Post"}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="Enter post title"
                        disabled={generatingMetadata}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="slug">Slug *</Label>
                      <Input
                        id="slug"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="url-friendly-slug"
                        disabled={generatingMetadata}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="excerpt">Excerpt</Label>
                      <Textarea
                        id="excerpt"
                        value={excerpt}
                        onChange={(e) => setExcerpt(e.target.value)}
                        placeholder="Brief summary of the post"
                        rows={2}
                        disabled={generatingMetadata}
                      />
                    </div>

                    <BlogEditor value={content} onChange={handleContentChange} />

                    {!editingPost && (
                      <div className="flex flex-col gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Search metadata</p>
                          <p className="text-xs text-muted-foreground">
                            Generate a title, slug, excerpt, category, and tags grounded in this Markdown.
                          </p>
                          {metadataGenerated && (
                            <p className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                              <Check className="h-3.5 w-3.5" />
                              Generated — review before saving
                            </p>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleGenerateMetadata}
                          disabled={generatingMetadata || !content.trim() || saving}
                          className="shrink-0"
                        >
                          {generatingMetadata ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <WandSparkles className="h-4 w-4" />
                          )}
                          {generatingMetadata ? "Generating..." : "Generate metadata"}
                        </Button>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">Category</Label>
                        <Input
                          id="category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          placeholder="e.g., Tips, Guides"
                          disabled={generatingMetadata}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                          id="tags"
                          value={tags}
                          onChange={(e) => setTags(e.target.value)}
                          placeholder="negotiation, financing"
                          disabled={generatingMetadata}
                        />
                      </div>
                    </div>

                    <BlogImageUpload
                      imageUrl={featuredImage}
                      onImageChange={setFeaturedImage}
                    />

                    {content && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground p-3 bg-secondary/50 rounded-lg">
                        <Clock className="h-4 w-4" />
                        <span>Estimated read time: {calculateReadTime(content)}</span>
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="published"
                        checked={published}
                        onCheckedChange={setPublished}
                      />
                      <Label htmlFor="published">Publish immediately</Label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        variant="outline"
                        onClick={() => handleDialogOpenChange(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleSave} disabled={saving || generatingMetadata}>
                        {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        {editingPost ? "Update" : "Create"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {loadingPosts ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : posts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground mb-4">No blog posts yet.</p>
                  <Button onClick={openNewDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create your first post
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {posts.map((post) => (
                  <Card key={post.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            {post.title}
                            {post.published ? (
                              <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-0.5 rounded-full">
                                Published
                              </span>
                            ) : (
                              <span className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 px-2 py-0.5 rounded-full">
                                Draft
                              </span>
                            )}
                          </CardTitle>
                          <CardDescription>
                            /{post.slug} • {post.category || "Uncategorized"}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => togglePublish(post)}
                            title={post.published ? "Unpublish" : "Publish"}
                          >
                            {post.published ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(post)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Post?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently
                                  delete the blog post "{post.title}".
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(post.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardHeader>
                    {post.excerpt && (
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.excerpt}
                        </p>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="foundations">
            <FoundationVideosManager />
          </TabsContent>

          <TabsContent value="beta">
            <BetaTestersManager />
          </TabsContent>

          <TabsContent value="applications">
            <BetaApplicationsManager />
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Homepage Settings</CardTitle>
                <CardDescription>Control what appears on the public landing page.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="show-signup-card" className="text-base">
                      Show daashboard signup card
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Display the lifetime-access conversion card on the homepage.
                    </p>
                  </div>
                  <Switch
                    id="show-signup-card"
                    checked={!!showSignupCard}
                    onCheckedChange={async (checked) => {
                      await updateShowSignupCard(checked);
                      toast({ title: "Saved", description: `Signup card ${checked ? "visible" : "hidden"}.` });
                    }}
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="show-beta-card" className="text-base">
                      Show beta tester signup card
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Display the private-beta application card on the homepage.
                    </p>
                  </div>
                  <Switch
                    id="show-beta-card"
                    checked={!!showBetaSignupCard}
                    onCheckedChange={async (checked) => {
                      await updateShowBetaSignupCard(checked);
                      toast({ title: "Saved", description: `Beta card ${checked ? "visible" : "hidden"}.` });
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </main>

    </AdaptiveLayout>
  );
};

export default Admin;
