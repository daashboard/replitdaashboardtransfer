/**
 * Calculate read time for a blog post based on word count.
 * Uses 200 words per minute as the standard reading speed.
 */
export const calculateReadTime = (content: string): string => {
  if (!content) return "1 min read";
  
  // Strip HTML/Markdown tags for accurate word count
  const plainText = content
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/[#*_`~[\]]/g, "") // Remove common Markdown syntax
    .trim();
  
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const wordsPerMinute = 200;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  
  return `${minutes} min read`;
};

/**
 * Format a date string for display.
 */
export const formatBlogDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
