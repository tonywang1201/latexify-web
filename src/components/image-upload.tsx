"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Upload, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

interface ImageUploadProps {
  onFileSelect: (file: File) => void;
  imagePreview: string | null;
  status: string;
  onReset: () => void;
}

export function ImageUpload({
  onFileSelect,
  imagePreview,
  status,
  onReset,
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("请上传图片文件");
        return;
      }
      if (file.size > MAX_SIZE) {
        toast.error("文件大小不能超过 10MB");
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect]
  );

  // Global paste listener
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) processFile(file);
          return;
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [processFile]);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (dragCounter.current === 1) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset so the same file can be re-selected
    e.target.value = "";
  };

  const isProcessing = status === "uploading" || status === "recognizing";
  const hasPreview = imagePreview && (status === "done" || status === "error" || isProcessing);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          图片上传
        </h2>
        {hasPreview && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-muted-foreground hover:text-foreground cursor-pointer gap-1.5 text-xs"
          >
            <RotateCcw className="size-3" />
            重新上传
          </Button>
        )}
      </div>

      {hasPreview ? (
        <div className="animate-fade-in relative flex-1 min-h-[280px] rounded-xl overflow-hidden border border-border/60 bg-muted/30">
          {/* Image preview */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="上传的公式图片"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>

          {/* Processing overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3 animate-fade-in">
              <div className="relative">
                <Loader2 className="size-8 text-primary animate-spin" />
                <div className="absolute inset-0 size-8 rounded-full border-2 border-primary/20 animate-soft-pulse" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">
                {status === "uploading" ? "正在上传..." : "正在识别公式..."}
              </p>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`
            upload-zone relative flex-1 min-h-[280px] rounded-xl cursor-pointer
            border-2 border-dashed transition-all duration-300 ease-out
            flex flex-col items-center justify-center gap-4 group
            ${
              isDragging
                ? "border-primary bg-primary/5 scale-[1.01] animate-border-glow"
                : "border-border/60 hover:border-primary/40 hover:bg-muted/30"
            }
          `}
        >
          {/* Glow blob on drag */}
          {isDragging && (
            <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-primary/10 rounded-full blur-3xl animate-soft-pulse" />
            </div>
          )}

          <div
            className={`
              relative z-10 rounded-2xl p-4 transition-all duration-300
              ${isDragging ? "bg-primary/10 scale-110" : "bg-muted/50 group-hover:bg-muted/80 group-hover:scale-105"}
            `}
          >
            {isDragging ? (
              <Upload className="size-7 text-primary transition-colors duration-300" />
            ) : (
              <ImagePlus className="size-7 text-muted-foreground group-hover:text-primary/70 transition-colors duration-300" />
            )}
          </div>

          <div className="relative z-10 text-center space-y-1.5">
            <p className="text-sm font-medium text-foreground/80">
              {isDragging ? "松开以上传图片" : "拖拽、粘贴或点击上传"}
            </p>
            <p className="text-xs text-muted-foreground">
              支持 JPG、PNG、WebP 格式，最大 10MB
            </p>
          </div>

          {/* Keyboard shortcut hint */}
          {!isDragging && (
            <div className="relative z-10 flex items-center gap-2 mt-1">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground/60 bg-muted/60 rounded border border-border/40">
                Ctrl+V
              </kbd>
              <span className="text-[10px] text-muted-foreground/50">粘贴图片</span>
            </div>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Loading skeletons for initial state */}
      {status === "idle" && !imagePreview && (
        <div className="sr-only">
          <Skeleton className="h-4 w-full" />
        </div>
      )}
    </div>
  );
}
