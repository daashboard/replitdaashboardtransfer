import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Upload,
  Trash2,
  FileImage,
  File,
  ExternalLink,
  Edit,
  X,
  Save,
} from "lucide-react";
import { usePreapprovalDocuments, PreapprovalDocument } from "@/hooks/usePreapprovalDocuments";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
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

interface PreapprovalDocumentsProps {
  vehicleProfileId: string;
  isEditing: boolean;
  onEdit?: () => void;
}

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function PreapprovalDocuments({
  vehicleProfileId,
  isEditing,
  onEdit,
}: PreapprovalDocumentsProps) {
  const { documents, loading, uploadDocument, deleteDocument } =
    usePreapprovalDocuments(vehicleProfileId);
  const [uploading, setUploading] = useState(false);
  const [notes, setNotes] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  // Generate signed URLs for all documents
  useEffect(() => {
    const generateSignedUrls = async () => {
      const urls: Record<string, string> = {};
      for (const doc of documents) {
        const { data } = await supabase.storage
          .from("preapproval-documents")
          .createSignedUrl(doc.file_url, 3600); // 1 hour expiry
        if (data?.signedUrl) {
          urls[doc.id] = data.signedUrl;
        }
      }
      setSignedUrls(urls);
    };
    if (documents.length > 0) {
      generateSignedUrls();
    }
  }, [documents]);

  const validateFile = useCallback((file: File): boolean => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error(`"${file.name}" is not a valid file type`);
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(`"${file.name}" exceeds 10MB limit`);
      return false;
    }

    return true;
  }, []);

  const handleSaveUpload = useCallback(async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const file of selectedFiles) {
      const { error } = await uploadDocument(file, notes);
      if (error) {
        errorCount++;
      } else {
        successCount++;
      }
    }

    setUploading(false);

    if (successCount > 0) {
      toast.success(`${successCount} document${successCount > 1 ? "s" : ""} uploaded successfully`);
    }
    if (errorCount > 0) {
      toast.error(`Failed to upload ${errorCount} document${errorCount > 1 ? "s" : ""}`);
    }

    setNotes("");
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [selectedFiles, notes, uploadDocument]);

  const handleClearFile = useCallback((index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleClearAllFiles = useCallback(() => {
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      if (validateFile(files[i])) {
        validFiles.push(files[i]);
      }
    }
    
    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Keep setting to true in case dragenter was missed
    if (!isDragOver) setIsDragOver(true);
  }, [isDragOver]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set to false if leaving the drop zone entirely
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const validFiles: File[] = [];
      for (let i = 0; i < files.length; i++) {
        if (validateFile(files[i])) {
          validFiles.push(files[i]);
        }
      }
      if (validFiles.length > 0) {
        setSelectedFiles(prev => [...prev, ...validFiles]);
      }
    }
  }, [validateFile]);


  const handleDelete = async (docId: string, fileUrl: string) => {
    const { error } = await deleteDocument(docId, fileUrl);
    if (error) {
      toast.error("Failed to delete document");
    } else {
      toast.success("Document deleted");
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) {
      return <FileImage className="h-4 w-4" />;
    }
    return <File className="h-4 w-4" />;
  };

  const isImage = (fileType: string) => fileType.startsWith("image/");

  if (loading) {
    return (
      <div className="glass-card">
        <div className="glass-card-header">
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
            <FileText className="h-5 w-5 text-primary/70" />
            Pre-Approval Documents
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
          <FileText className="h-5 w-5 text-primary/70" />
          Pre-Approval Documents
        </h2>
        {!isEditing && onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit} className="h-7 px-2">
            <Edit className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>


      {isEditing && (
        <div className="space-y-3 mb-4 pb-4 border-b border-border">
          <Input
            placeholder="Notes for this document (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleFileSelect}
            multiple
            className="hidden"
          />
          
          {/* Drop zone - always visible when editing */}
          <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`
              border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
              ${isDragOver 
                ? "border-primary bg-primary/5" 
                : "border-border hover:border-primary/50 hover:bg-muted/50"
              }
            `}
          >
            <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground pointer-events-none" />
            <p className="text-sm font-medium pointer-events-none">
              Drop files here or click to upload
            </p>
            <p className="text-xs text-muted-foreground mt-1 pointer-events-none">
              JPG, PNG, WebP, GIF, or PDF up to 10MB each
            </p>
          </div>

          {/* Selected files preview */}
          {selectedFiles.length > 0 && (
            <div className="border border-border rounded-lg p-4 bg-secondary/30 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""} selected
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAllFiles}
                  disabled={uploading}
                  className="h-7 px-2 text-muted-foreground"
                >
                  Clear all
                </Button>
              </div>
              
              <div className="space-y-2">
                {selectedFiles.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="flex items-center gap-3 p-2 rounded bg-background/50">
                    {file.type.startsWith("image/") ? (
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Preview"
                        className="w-10 h-10 object-cover rounded border border-border"
                      />
                    ) : (
                      <div className="w-10 h-10 flex items-center justify-center bg-muted rounded border border-border">
                        <File className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleClearFile(index)}
                      disabled={uploading}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                onClick={handleSaveUpload}
                disabled={uploading}
                className="w-full"
              >
                <Save className="h-4 w-4 mr-2" />
                {uploading ? "Uploading..." : `Save ${selectedFiles.length} Document${selectedFiles.length > 1 ? "s" : ""}`}
              </Button>
            </div>
          )}
        </div>
      )}

      {documents.length > 0 ? (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-start gap-3 p-3 border border-border rounded-lg bg-secondary/30"
            >
              {isImage(doc.file_type) && signedUrls[doc.id] ? (
                <a
                  href={signedUrls[doc.id]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0"
                >
                  <img
                    src={signedUrls[doc.id]}
                    alt={doc.file_name}
                    className="w-16 h-16 object-cover rounded border border-border"
                  />
                </a>
              ) : (
                <div className="w-16 h-16 flex items-center justify-center bg-muted rounded border border-border">
                  <File className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{doc.file_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(doc.file_size)}
                    </p>
                    {doc.notes && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {doc.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {signedUrls[doc.id] && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        asChild
                      >
                        <a
                          href={signedUrls[doc.id]}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    {isEditing && (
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
                            <AlertDialogTitle>Delete Document</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{doc.file_name}"?
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(doc.id, doc.file_url)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No pre-approval documents uploaded
        </p>
      )}
    </div>
  );
}
