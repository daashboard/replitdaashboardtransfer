import React, { useRef, useState, useEffect, ChangeEvent, DragEvent, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, X, Image as ImageIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DisclaimerProofUploadProps {
  /** The currently selected file, if any */
  file: File | null;
  /** Callback when a file is selected or removed */
  onFileSelect: (file: File | null) => void;
  /** Whether the file is currently being uploaded or processed */
  isUploading?: boolean;
  /** Upload progress percentage (0-100) */
  uploadProgress?: number;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Optional class name for the wrapper */
  className?: string;
  /** Optional error message to display */
  error?: string | null;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB
const PHOTO_LIBRARY_TYPES = ["image/heic", "image/heif"];

// Mobile photo libraries can return HEIC/HEIF, while the private proof
// endpoint accepts JPEG/PNG/WebP. Convert locally before requesting an upload.
async function preparePhoto(file: File): Promise<File> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const isHeic = PHOTO_LIBRARY_TYPES.includes(file.type.toLowerCase()) ||
    extension === "heic" || extension === "heif";
  if (!isHeic) {
    if (file.type || !extension) return file;
    const type = extension === "jpg" || extension === "jpeg" ? "image/jpeg"
      : extension === "png" ? "image/png"
      : extension === "webp" ? "image/webp" : "";
    return type ? new File([file], file.name, { type }) : file;
  }

  if (file.size > 25 * 1024 * 1024) throw new Error("Photo is too large to convert. Choose a smaller image.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 3200 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    if (!canvas.width || !canvas.height) throw new Error("Could not read this photo.");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not convert this photo.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) throw new Error("Could not convert this photo.");
    return new File([blob], file.name.replace(/\.hei[cf]$/i, ".jpg"), { type: "image/jpeg" });
  } catch {
    throw new Error("This photo could not be read. Try saving it as JPG or PNG, then upload it again.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function DisclaimerProofUpload({
  file,
  onFileSelect,
  isUploading = false,
  uploadProgress = 0,
  disabled = false,
  className,
  error,
}: DisclaimerProofUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Generate preview URL when file changes
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    // Free memory when component unmounts or file changes
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const validateFile = (selectedFile: File): boolean => {
    setLocalError(null);

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setLocalError("Invalid file type. Please upload a JPG, PNG, or WebP image.");
      return false;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setLocalError(`File is too large. Maximum size is 8 MB.`);
      return false;
    }

    return true;
  };

  const handleFile = async (selectedFile: File) => {
    setIsPreparing(true);
    setLocalError(null);
    // Do not submit a previously selected photo while a replacement is decoding.
    onFileSelect(null);
    try {
      const prepared = await preparePhoto(selectedFile);
      if (validateFile(prepared)) onFileSelect(prepared);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Could not read this photo.");
    } finally {
      setIsPreparing(false);
    }
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled || isUploading || isPreparing) return;
    setIsDragging(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled || isUploading || isPreparing) return;
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading || isPreparing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void handleFile(e.target.files[0]);
    }
    // Reset input value so selecting the same file again triggers change event
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || isUploading || isPreparing) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  const removeFile = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (disabled || isUploading || isPreparing) return;
    onFileSelect(null);
    setLocalError(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const displayError = error || localError;

  return (
    <div className={cn("space-y-2", className)}>
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileInput}
        accept="image/*,.heic,.heif"
        className="hidden"
        disabled={disabled || isUploading || isPreparing}
        aria-label="Choose disclaimer photo from camera roll or files"
      />

      {!file ? (
        <div
          role="button"
          tabIndex={disabled || isUploading || isPreparing ? -1 : 0}
          onKeyDown={handleKeyDown}
          onClick={() => !disabled && !isUploading && !isPreparing && inputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={cn(
            "relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            disabled || isUploading || isPreparing
              ? "opacity-50 cursor-not-allowed border-border bg-muted/50"
              : "cursor-pointer",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/50"
          )}
        >
          <div className="bg-primary/10 p-3 rounded-full mb-3">
            <Upload className="h-6 w-6 text-primary" />
          </div>
          <p className="text-sm font-medium mb-1">
            {isPreparing ? "Preparing photo..." : "Choose a photo from your camera roll or files"}
          </p>
          <p className="text-xs text-muted-foreground max-w-[250px] mx-auto">
            Clear, uncropped fine print works best.
          </p>
          <p className="text-xs text-muted-foreground mt-2 font-mono bg-muted px-2 py-0.5 rounded">
            JPG, PNG, WebP or HEIC photo • up to 8 MB after conversion
          </p>
        </div>
      ) : (
        <div
          className={cn(
            "relative flex items-center gap-4 p-3 border rounded-lg bg-secondary/30",
            (disabled || isUploading) && "opacity-80"
          )}
        >
          {previewUrl ? (
            <div className="relative h-16 w-16 shrink-0 rounded-md overflow-hidden border border-border/50 bg-muted flex items-center justify-center">
              <img
                src={previewUrl}
                alt="Disclaimer preview"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="h-16 w-16 shrink-0 rounded-md bg-muted border border-border/50 flex items-center justify-center">
              <ImageIcon className="h-6 w-6 text-muted-foreground" />
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" title={file.name}>
                  {file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </p>
              </div>
              
              {!isUploading && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={removeFile}
                  disabled={disabled}
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {isUploading && (
              <div className="w-full mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium">Uploading...</span>
                  <span className="text-muted-foreground font-mono">{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} className="h-1.5" />
              </div>
            )}
          </div>
        </div>
      )}

      {displayError && (
        <div className="flex items-center gap-2 text-sm text-destructive mt-2 bg-destructive/10 px-3 py-2 rounded-md">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <p>{displayError}</p>
        </div>
      )}
    </div>
  );
}
