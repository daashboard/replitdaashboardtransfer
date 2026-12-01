import { Button } from "@/components/ui/button";
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link,
  Code,
  Quote,
  Image,
  Strikethrough,
  Minus,
  Table,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

interface MarkdownToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  value: string;
  onChange: (value: string) => void;
}

interface FormatAction {
  icon: React.ReactNode;
  label: string;
  prefix: string;
  suffix: string;
  block?: boolean;
  shortcut?: string;
  separator?: boolean;
}

const formatActions: FormatAction[] = [
  { icon: <Bold className="h-4 w-4" />, label: "Bold", prefix: "**", suffix: "**", shortcut: "Ctrl+B" },
  { icon: <Italic className="h-4 w-4" />, label: "Italic", prefix: "_", suffix: "_", shortcut: "Ctrl+I" },
  { icon: <Strikethrough className="h-4 w-4" />, label: "Strikethrough", prefix: "~~", suffix: "~~" },
  { icon: <Code className="h-4 w-4" />, label: "Inline Code", prefix: "`", suffix: "`" },
  { icon: null, label: "", prefix: "", suffix: "", separator: true },
  { icon: <Heading1 className="h-4 w-4" />, label: "Heading 1", prefix: "# ", suffix: "", block: true },
  { icon: <Heading2 className="h-4 w-4" />, label: "Heading 2", prefix: "## ", suffix: "", block: true },
  { icon: <Heading3 className="h-4 w-4" />, label: "Heading 3", prefix: "### ", suffix: "", block: true },
  { icon: null, label: "", prefix: "", suffix: "", separator: true },
  { icon: <List className="h-4 w-4" />, label: "Bullet List", prefix: "- ", suffix: "", block: true },
  { icon: <ListOrdered className="h-4 w-4" />, label: "Numbered List", prefix: "1. ", suffix: "", block: true },
  { icon: <Quote className="h-4 w-4" />, label: "Blockquote", prefix: "> ", suffix: "", block: true },
  { icon: <Minus className="h-4 w-4" />, label: "Horizontal Rule", prefix: "\n---\n", suffix: "", block: true },
  { icon: null, label: "", prefix: "", suffix: "", separator: true },
  { icon: <Link className="h-4 w-4" />, label: "Link", prefix: "[", suffix: "](url)" },
  { icon: <Image className="h-4 w-4" />, label: "Image", prefix: "![alt text](", suffix: ")" },
  { icon: <Table className="h-4 w-4" />, label: "Table", prefix: "\n| Header 1 | Header 2 | Header 3 |\n| --- | --- | --- |\n| ", suffix: " | Cell 2 | Cell 3 |\n", block: true },
];

export const insertFormat = (
  action: FormatAction,
  textarea: HTMLTextAreaElement,
  value: string,
  onChange: (value: string) => void
) => {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = value.substring(start, end);

  let newText: string;
  let selStart: number;
  let selEnd: number;

  if (action.block) {
    const beforeSelection = value.substring(0, start);
    const lineStart = beforeSelection.lastIndexOf("\n") + 1;
    const beforeLine = value.substring(0, lineStart);
    const currentLineText = value.substring(lineStart, start);
    const afterSelection = value.substring(end);
    const lineContent = selectedText || "text";

    // Check if already formatted — toggle off
    if (currentLineText.startsWith(action.prefix)) {
      newText = beforeLine + currentLineText.slice(action.prefix.length) + selectedText + afterSelection;
      selStart = start - action.prefix.length;
      selEnd = selStart + lineContent.length;
    } else {
      newText = beforeLine + action.prefix + currentLineText + lineContent + action.suffix + afterSelection;
      selStart = lineStart + action.prefix.length + currentLineText.length;
      selEnd = selStart + lineContent.length;
    }
  } else {
    const beforeSelection = value.substring(0, start);
    const afterSelection = value.substring(end);

    // Check if already wrapped — toggle off
    const prefixLen = action.prefix.length;
    const suffixLen = action.suffix.length;
    const before = value.substring(start - prefixLen, start);
    const after = value.substring(end, end + suffixLen);

    if (before === action.prefix && after === action.suffix && selectedText.length > 0) {
      // Remove formatting
      newText = value.substring(0, start - prefixLen) + selectedText + value.substring(end + suffixLen);
      selStart = start - prefixLen;
      selEnd = selStart + selectedText.length;
    } else {
      const wrappedText = selectedText || "text";
      newText = beforeSelection + action.prefix + wrappedText + action.suffix + afterSelection;
      selStart = start + prefixLen;
      selEnd = selStart + wrappedText.length;
    }
  }

  onChange(newText);

  // Use requestAnimationFrame to ensure DOM has updated before restoring selection
  requestAnimationFrame(() => {
    textarea.focus();
    textarea.setSelectionRange(selStart, selEnd);
  });
};

export const MarkdownToolbar = ({ textareaRef, value, onChange }: MarkdownToolbarProps) => {
  const handleInsert = (action: FormatAction) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    insertFormat(action, textarea, value, onChange);
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex flex-wrap items-center gap-0.5 p-1.5 border border-input rounded-t-md bg-muted/50">
        {formatActions.map((action, idx) =>
          action.separator ? (
            <Separator key={`sep-${idx}`} orientation="vertical" className="h-6 mx-1" />
          ) : (
            <Tooltip key={action.label}>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => handleInsert(action)}
                >
                  {action.icon}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="text-xs">
                  {action.label}
                  {action.shortcut && (
                    <span className="ml-2 text-muted-foreground">{action.shortcut}</span>
                  )}
                </p>
              </TooltipContent>
            </Tooltip>
          )
        )}
      </div>
    </TooltipProvider>
  );
};

// Export format actions for keyboard shortcut mapping
export const getFormatActionByShortcut = (key: string, ctrlKey: boolean): FormatAction | null => {
  if (!ctrlKey) return null;
  const map: Record<string, string> = {
    b: "Bold",
    i: "Italic",
  };
  const label = map[key.toLowerCase()];
  return formatActions.find((a) => a.label === label) || null;
};
