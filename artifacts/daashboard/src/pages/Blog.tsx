import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";
import { FileText, Clock, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { calculateReadTime, formatBlogDate } from "@/lib/blogUtils";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: string | null;
  featured_image: string | null;
  featuredImage?: string | null;
  published_at: string | null;
  publishedAt?: string | null;
  created_at: string;
  createdAt?: string;
}

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("id, title, slug, excerpt, content, category, featured_image, published_at, created_at")
          .eq("published", true)
          .order("published_at", { ascending: false });

        if (error) throw error;
        setPosts(data || []);
      } catch (err) {
        console.error("Error fetching blog posts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <AdaptiveLayout>

      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12 halftone-dots rounded-2xl p-8 -mx-4 md:mx-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-sm mb-4">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Blog</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Auto Shopping Insights</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tips, guides, and industry insights to help you make smarter car buying decisions.
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {/* Posts */}
          {!loading && posts.length > 0 && (
            <div className="space-y-6">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="border border-border bg-card rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300"
                >
                  <Link to={`/blog/${post.slug}`} className="block group">
                    {post.featured_image && (
                      <div className="aspect-[21/9] overflow-hidden">
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-3 text-sm text-muted-foreground">
                        {post.category && (
                          <span className="px-3 py-1 bg-secondary rounded-full">
                            {post.category}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {calculateReadTime(post.content)}
                        </span>
                        <span>
                          {formatBlogDate(
                            post.publishedAt ||
                              post.published_at ||
                              post.createdAt ||
                              post.created_at,
                          )}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="text-muted-foreground mb-4">{post.excerpt}</p>
                      )}
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all">
                        Read more
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && posts.length === 0 && (
            <div className="p-8 border border-dashed border-border rounded-2xl text-center bg-secondary/20">
              <div className="p-4 bg-secondary/50 rounded-full w-fit mx-auto mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-bold mb-2">No Posts Yet</h3>
              <p className="text-muted-foreground">
                Check back soon for tips, guides, and insights on car buying!
              </p>
            </div>
          )}
        </div>
      </main>

    </AdaptiveLayout>
  );
};

export default Blog;
