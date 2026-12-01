import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ArrowLeft, Clock, Loader2, FileText } from "lucide-react";
import { calculateReadTime, formatBlogDate } from "@/lib/blogUtils";
import ReactMarkdown from "react-markdown";
import { ReadingProgress } from "@/components/knowledge/ReadingProgress";
import { useSEO } from "@/hooks/useSEO";
import { ReadAloudButton } from "@/components/ReadAloudButton";

interface BlogPostData {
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

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null) as React.RefObject<HTMLElement>;

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("id, title, slug, excerpt, content, category, featured_image, published_at, created_at")
          .eq("slug", slug)
          .eq("published", true)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          setNotFound(true);
        } else {
          setPost(data);
        }
      } catch (err) {
        console.error("Error fetching blog post:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  const seoDescription = useMemo(() => {
    if (!post) return "";
    const base = post.excerpt || post.content.replace(/[#>*_`\-[\]()!]/g, " ").replace(/\s+/g, " ").trim();
    return base.length > 155 ? base.slice(0, 152).trimEnd() + "..." : base;
  }, [post]);

  useSEO({
    title: post ? `${post.title} | Average Auto Shopper Blog` : "Blog | Average Auto Shopper",
    description: seoDescription || "Read the latest car buying insights and dealership tips from Average Auto Shopper.",
    canonical: post ? `https://averageautoshopper.com/blog/${post.slug}` : "https://averageautoshopper.com/blog",
    jsonLd: post
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: seoDescription,
          image: post.featured_image || undefined,
          datePublished: post.published_at || post.created_at,
          dateModified: post.published_at || post.created_at,
          author: { "@type": "Organization", name: "Average Auto Shopper" },
          publisher: {
            "@type": "Organization",
            name: "Average Auto Shopper",
            logo: { "@type": "ImageObject", url: "https://averageautoshopper.com/favicon.png" },
          },
          mainEntityOfPage: `https://averageautoshopper.com/blog/${post.slug}`,
          articleSection: post.category || undefined,
        }
      : undefined,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 px-4 py-12">
          <div className="container mx-auto max-w-3xl text-center">
            <div className="p-4 bg-secondary/50 rounded-full w-fit mx-auto mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Post Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The blog post you're looking for doesn't exist or has been unpublished.
            </p>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Blog
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ReadingProgress />
      <Header />

      <main className="flex-1 px-4 py-12">
        <article ref={articleRef} className="container mx-auto max-w-3xl">
          {/* Back link */}
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>

          {/* Featured image */}
          {post.featured_image && (
            <div className="aspect-[21/9] overflow-hidden rounded-2xl mb-8 border border-border">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Meta */}
          <div className="flex items-center gap-3 mb-4 text-sm text-muted-foreground">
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
               post.publishedAt || post.published_at || post.createdAt || post.created_at,
             )}
           </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{post.title}</h1>

          <div className="mb-8">
            <ReadAloudButton containerRef={articleRef} />
            <p className="text-xs text-muted-foreground mt-2">Reads the article aloud. Charts, graphs, tables, and interactive tools are skipped.</p>
          </div>


          {/* Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <ReactMarkdown
              components={{
                h1: ({ children }) => <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>,
                h2: ({ children }) => <h2 className="text-2xl font-bold mt-8 mb-3">{children}</h2>,
                h3: ({ children }) => <h3 className="text-xl font-semibold mt-6 mb-2">{children}</h3>,
                p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
                ul: ({ children }) => <ul className="mb-4 ml-6 list-disc space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="mb-4 ml-6 list-decimal space-y-1">{children}</ol>,
                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-primary pl-4 my-4 italic text-muted-foreground">
                    {children}
                  </blockquote>
                ),
                a: ({ href, children }) => {
                  const isInternal = href?.startsWith('/');
                  if (isInternal) {
                    return (
                      <Link to={href!} className="text-primary underline hover:no-underline font-semibold">
                        {children}
                      </Link>
                    );
                  }
                  return (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline hover:no-underline">
                      {children}
                    </a>
                  );
                },
                img: ({ src, alt }) => (
                  <img src={src} alt={alt || ""} className="rounded-xl my-6 w-full" />
                ),
                code: ({ children, className }) => {
                  const isBlock = className?.includes("language-");
                  if (isBlock) {
                    return (
                      <pre className="bg-muted rounded-lg p-4 overflow-x-auto my-4">
                        <code className="text-sm">{children}</code>
                      </pre>
                    );
                  }
                  return <code className="bg-muted px-1.5 py-0.5 rounded text-sm">{children}</code>;
                },
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
