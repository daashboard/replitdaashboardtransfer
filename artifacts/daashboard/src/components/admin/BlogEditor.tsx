import React, { useRef, useCallback, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownToolbar, insertFormat, getFormatActionByShortcut } from "./MarkdownToolbar";
import { Eye, PenLine, Columns } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

interface BlogEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export const BlogEditor = ({ value, onChange }: BlogEditorProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [viewMode, setViewMode] = useState<"write" | "preview" | "split">("split");

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.ctrlKey || e.metaKey) {
        const action = getFormatActionByShortcut(e.key, true);
        if (action && textareaRef.current) {
          e.preventDefault();
          insertFormat(action, textareaRef.current, value, onChange);
        }
      }

      // Tab key inserts spaces instead of changing focus
      if (e.key === "Tab") {
        e.preventDefault();
        const textarea = textareaRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newValue = value.substring(0, start) + "  " + value.substring(end);
        onChange(newValue);
        requestAnimationFrame(() => {
          textarea.focus();
          textarea.setSelectionRange(start + 2, start + 2);
        });
      }
    },
    [value, onChange]
  );

  const editorPane = (
    <div className="flex flex-col h-full min-h-0">
      <MarkdownToolbar textareaRef={textareaRef as React.RefObject<HTMLTextAreaElement>} value={value} onChange={onChange} />
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Write your blog post content in Markdown..."
        className={cn(
          "flex-1 min-h-[400px] rounded-t-none border-t-0 resize-none font-mono text-sm leading-relaxed",
          viewMode === "split" && "rounded-br-none"
        )}
      />
    </div>
  );

  const previewPane = (
    <div
      className={cn(
        "prose prose-sm dark:prose-invert max-w-none overflow-y-auto p-4 border border-input rounded-md bg-card min-h-[400px]",
        viewMode === "split" && "rounded-l-none border-l-0 rounded-tl-none"
      )}
    >
      {value ? (
        <ReactMarkdown
          components={{
            h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-3 first:mt-0">{children}</h1>,
            h2: ({ children }) => <h2 className="text-xl font-semibold mt-5 mb-2">{children}</h2>,
            h3: ({ children }) => <h3 className="text-lg font-semibold mt-4 mb-2">{children}</h3>,
            p: ({ children }) => <p className="mb-3 leading-relaxed">{children}</p>,
            ul: ({ children }) => <ul className="mb-3 ml-4 list-disc space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="mb-3 ml-4 list-decimal space-y-1">{children}</ol>,
            li: ({ children }) => <li>{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-4">
                {children}
              </blockquote>
            ),
            code: ({ children, className }) => {
              const isBlock = className?.includes("language-");
              return isBlock ? (
                <pre className="bg-muted rounded-lg p-4 overflow-x-auto my-4">
                  <code className="text-sm">{children}</code>
                </pre>
              ) : (
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>
              );
            },
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline hover:no-underline">
                {children}
              </a>
            ),
            img: ({ src, alt }) => (
              <img src={src} alt={alt || ""} className="rounded-lg max-w-full my-4" />
            ),
            hr: () => <hr className="my-6 border-border" />,
            table: ({ children }) => (
              <div className="overflow-x-auto my-4">
                <table className="min-w-full border border-border">{children}</table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-border px-3 py-2 bg-muted font-semibold text-left">{children}</th>
            ),
            td: ({ children }) => (
              <td className="border border-border px-3 py-2">{children}</td>
            ),
          }}
        >
          {value}
        </ReactMarkdown>
      ) : (
        <p className="text-muted-foreground italic">Preview will appear here as you type...</p>
      )}
    </div>
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Content *</span>
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as typeof viewMode)}>
          <TabsList className="h-8">
            <TabsTrigger value="write" className="text-xs px-2 h-6 gap-1">
              <PenLine className="h-3 w-3" />
              Write
            </TabsTrigger>
            <TabsTrigger value="split" className="text-xs px-2 h-6 gap-1">
              <Columns className="h-3 w-3" />
              Split
            </TabsTrigger>
            <TabsTrigger value="preview" className="text-xs px-2 h-6 gap-1">
              <Eye className="h-3 w-3" />
              Preview
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {viewMode === "write" && editorPane}

      {viewMode === "preview" && previewPane}

      {viewMode === "split" && (
        <div className="grid grid-cols-2 gap-0">
          <div>{editorPane}</div>
          <div>{previewPane}</div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Supports Markdown. Use <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">Ctrl+B</kbd> for bold, <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">Ctrl+I</kbd> for italic, or use the toolbar above.
      </p>
    </div>
  );
};
