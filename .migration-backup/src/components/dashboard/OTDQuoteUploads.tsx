import { useState, useRef, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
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
import {
  FileText,
  Upload,
  Trash2,
  File,
  ExternalLink,
  Info,
  Save,
} from "lucide-react";
import { useOTDQuotes } from "@/hooks/useOTDQuotes";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface OTDQuoteUploadsProps {
  vehicleProfileId: string;
}

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_QUOTES = 10;

type SortKey =
  | "upload_name_asc"
  | "upload_name_desc"
  | "file_name_asc"
  | "file_name_desc"
  | "date_desc"
  | "date_asc";

export function OTDQuoteUploads({ vehicleProfileId }: OTDQuoteUploadsProps) {
  const { quotes, loading, uploadQuote, deleteQuote } =
    useOTDQuotes(vehicleProfileId);
  const [uploadName, setUploadName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("date_desc");
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const gen = async () => {
      const urls: Record<string, string> = {};
      for (const q of quotes) {
        const { data } = await supabase.storage
          .from("otd-quotes")
          .createSignedUrl(q.file_url, 3600);
        if (data?.signedUrl) urls[q.id] = data.signedUrl;
      }
      setSignedUrls(urls);
    };
    if (quotes.length > 0) gen();
  }, [quotes]);

  const sortedQuotes = useMemo(() => {
    const arr = [...quotes];
    switch (sortKey) {
      case "upload_name_asc":
        return arr.sort((a, b) => a.upload_name.localeCompare(b.upload_name));
      case "upload_name_desc":
        return arr.sort((a, b) => b.upload_name.localeCompare(a.upload_name));
      case "file_name_asc":
        return arr.sort((a, b) => a.file_name.localeCompare(b.file_name));
      case "file_name_desc":
        return arr.sort((a, b) => b.file_name.localeCompare(a.file_name));
      case "date_asc":
        return arr.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      case "date_desc":
      default:
        return arr.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  }, [quotes, sortKey]);

  const validateFile = (file: File): boolean => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error(`"${file.name}" is not a valid file type`);
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`"${file.name}" exceeds 10MB limit`);
      return false;
    }
    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) setSelectedFile(file);
  };

  const handleSave = async () => {
    if (!selectedFile) {
      toast.error("Please select a file");
      return;
    }
    if (!uploadName.trim()) {
      toast.error("Please name your upload");
      return;
    }
    if (quotes.length >= MAX_QUOTES) {
      toast.error(`Maximum of ${MAX_QUOTES} OTD quotes allowed`);
      return;
    }
    setUploading(true);
    const { error } = await uploadQuote(selectedFile, uploadName.trim());
    setUploading(false);
    if (error) {
      toast.error("Failed to upload quote");
    } else {
      toast.success("OTD quote uploaded");
      setUploadName("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string, url: string) => {
    const { error } = await deleteQuote(id, url);
    if (error) toast.error("Failed to delete");
    else toast.success("OTD quote deleted");
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const atLimit = quotes.length >= MAX_QUOTES;

  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
          <FileText className="h-5 w-5 text-primary/70" />
          OTD Quote Uploads
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="text-foreground/70 hover:text-foreground">
                  <Info className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-xs">
                  Upload OTD (Out-the-Door) price quotes you've received from dealerships —
                  things like written quote sheets, emailed price breakdowns, screenshots, or
                  PDF buyer's orders. Include all line items (selling price, taxes, fees, add-ons)
                  so you can compare apples-to-apples. Name each upload with the dealership and
                  quote number for easy reference. Accepts JPG, PNG, WebP, GIF, or PDF up to 10MB.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </h2>
        <span className="text-xs text-foreground/80">
          {quotes.length} / {MAX_QUOTES}
        </span>
      </div>

      {/* Upload form */}
      <div className="space-y-3 mb-4 pb-4 border-b border-border">
        <Input
          placeholder="Name this upload (e.g. ABC Toyota — Quote #1234)"
          value={uploadName}
          onChange={(e) => setUploadName(e.target.value)}
          disabled={atLimit}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          onChange={handleFileSelect}
          className="hidden"
        />
        <div
          onClick={() => !atLimit && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            atLimit
              ? "border-border opacity-50 cursor-not-allowed"
              : "border-border hover:border-primary/50 hover:bg-muted/50 cursor-pointer"
          }`}
        >
          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          {selectedFile ? (
            <p className="text-sm font-medium truncate">{selectedFile.name}</p>
          ) : (
            <>
              <p className="text-sm font-medium">
                {atLimit ? `Limit of ${MAX_QUOTES} reached` : "Click to select a file"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                JPG, PNG, WebP, GIF, or PDF up to 10MB
              </p>
            </>
          )}
        </div>
        <Button
          onClick={handleSave}
          disabled={uploading || atLimit || !selectedFile || !uploadName.trim()}
          className="w-full"
        >
          <Save className="h-4 w-4 mr-2" />
          {uploading ? "Uploading..." : "Save OTD Quote"}
        </Button>
      </div>

      {/* Sort */}
      {quotes.length > 0 && (
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs text-muted-foreground">Sort by</span>
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="h-8 w-[200px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_desc">Date — Newest first</SelectItem>
              <SelectItem value="date_asc">Date — Oldest first</SelectItem>
              <SelectItem value="upload_name_asc">Upload name (A–Z)</SelectItem>
              <SelectItem value="upload_name_desc">Upload name (Z–A)</SelectItem>
              <SelectItem value="file_name_asc">File name (A–Z)</SelectItem>
              <SelectItem value="file_name_desc">File name (Z–A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* List */}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : sortedQuotes.length > 0 ? (
        <div className="space-y-3">
          {sortedQuotes.map((q) => {
            const isImage = q.file_type.startsWith("image/");
            const url = signedUrls[q.id];
            return (
              <div
                key={q.id}
                className="flex items-start gap-3 p-3 border border-border rounded-lg bg-secondary/30"
              >
                {isImage && url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                    <img
                      src={url}
                      alt={q.upload_name}
                      className="w-16 h-16 object-cover rounded border border-border"
                    />
                  </a>
                ) : (
                  <div className="w-16 h-16 flex items-center justify-center bg-muted rounded border border-border flex-shrink-0">
                    <File className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{q.upload_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{q.file_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(q.file_size)} ·{" "}
                        {new Date(q.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {url && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete OTD Quote</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{q.upload_name}"? This cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(q.id, q.file_url)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No OTD quotes uploaded yet</p>
      )}
    </div>
  );
}
