"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import { FormulaOutput } from "@/components/formula-output";
import { ThemeToggle } from "@/components/theme-toggle";
import { useFormulaRecognition } from "@/hooks/use-formula-recognition";

export default function Home() {
  const { status, imagePreview, latex, error, recognize, setLatex, reset } =
    useFormulaRecognition();

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  return (
    <div className="noise-bg relative min-h-svh flex flex-col">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-[40%] -right-[20%] w-[70%] h-[70%] rounded-full bg-primary/[0.03] blur-[120px]" />
        <div className="absolute -bottom-[30%] -left-[20%] w-[60%] h-[60%] rounded-full bg-amber-glow/[0.02] blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 animate-fade-in">
            <h1 className="text-xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary via-amber-glow to-primary bg-clip-text text-transparent">
                Latexify
              </span>
            </h1>
            <span className="hidden sm:inline-block text-xs text-muted-foreground/60 font-medium border border-border/50 rounded-full px-2 py-0.5">
              公式识别
            </span>
          </div>
          <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8">
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 h-full animate-slide-up"
          style={{ animationDelay: "0.15s" }}
        >
          {/* Left: upload */}
          <div className="rounded-2xl border border-border/40 bg-card/50 backdrop-blur-sm p-5 sm:p-6">
            <ImageUpload
              onFileSelect={recognize}
              imagePreview={imagePreview}
              status={status}
              onReset={reset}
            />
          </div>

          {/* Right: output */}
          <div className="rounded-2xl border border-border/40 bg-card/50 backdrop-blur-sm p-5 sm:p-6">
            <FormulaOutput
              latex={latex}
              onLatexChange={setLatex}
              status={status}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="relative z-10 border-t border-border/30 animate-fade-in"
        style={{ animationDelay: "0.3s" }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-center">
          <p className="text-xs text-muted-foreground/40">
            拖拽、粘贴或点击上传含公式的图片，由 Gemini 驱动识别
          </p>
        </div>
      </footer>
    </div>
  );
}
