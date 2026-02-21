"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Braces, Code2, Eye } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { CopyButton } from "@/components/copy-button";
import { latexToMathML } from "@/lib/temml-utils";

interface FormulaOutputProps {
  latex: string;
  onLatexChange: (latex: string) => void;
  status: string;
}

export function FormulaOutput({
  latex,
  onLatexChange,
  status,
}: FormulaOutputProps) {
  const [localLatex, setLocalLatex] = useState(latex);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  // Sync external latex changes
  useEffect(() => {
    setLocalLatex(latex);
  }, [latex]);

  const handleLatexEdit = useCallback(
    (value: string) => {
      setLocalLatex(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onLatexChange(value);
      }, 300);
    },
    [onLatexChange]
  );

  const mathml = useMemo(() => {
    if (!localLatex.trim()) return "";
    try {
      return latexToMathML(localLatex);
    } catch {
      return '<span class="temml-error">渲染错误</span>';
    }
  }, [localLatex]);

  const isLoading = status === "uploading" || status === "recognizing";
  const hasContent = localLatex.trim().length > 0;
  const showResult = hasContent && !isLoading;

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
        识别结果
      </h2>

      {/* Formula preview */}
      <div className="rounded-xl border border-border/60 bg-muted/20 min-h-[120px] flex items-center justify-center overflow-hidden">
        {isLoading ? (
          <div className="w-full p-6 space-y-3 animate-shimmer">
            <Skeleton className="h-5 w-3/4 mx-auto" />
            <Skeleton className="h-5 w-1/2 mx-auto" />
            <Skeleton className="h-5 w-2/3 mx-auto" />
          </div>
        ) : showResult ? (
          <div
            className="formula-preview w-full animate-slide-up flex items-center justify-center"
            dangerouslySetInnerHTML={{ __html: mathml }}
          />
        ) : (
          <div className="flex flex-col items-center gap-2.5 py-8 text-muted-foreground/50">
            <Eye className="size-6" />
            <p className="text-sm">公式预览将在此处显示</p>
          </div>
        )}
      </div>

      {/* Code tabs */}
      <Tabs defaultValue="latex" className="flex-1 flex flex-col min-h-0">
        <TabsList className="w-fit">
          <TabsTrigger value="latex" className="gap-1.5 cursor-pointer">
            <Code2 className="size-3.5" />
            LaTeX
          </TabsTrigger>
          <TabsTrigger value="mathml" className="gap-1.5 cursor-pointer">
            <Braces className="size-3.5" />
            MathML
          </TabsTrigger>
        </TabsList>

        <TabsContent value="latex" className="flex-1 mt-3 relative">
          {isLoading ? (
            <div className="space-y-2 p-4 rounded-xl border border-border/60 bg-muted/10">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
          ) : (
            <div className={`relative group ${showResult ? "animate-slide-up" : ""}`}>
              <Textarea
                value={localLatex}
                onChange={(e) => handleLatexEdit(e.target.value)}
                placeholder="LaTeX 代码将在此处显示，你也可以直接编辑..."
                className="min-h-[160px] font-mono text-sm resize-none bg-muted/10 border-border/60 focus:border-primary/40"
                spellCheck={false}
              />
              {hasContent && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <CopyButton getText={() => localLatex} />
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="mathml" className="flex-1 mt-3 relative">
          {isLoading ? (
            <div className="space-y-2 p-4 rounded-xl border border-border/60 bg-muted/10">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/6" />
            </div>
          ) : (
            <div className={`relative group ${showResult ? "animate-slide-up" : ""}`}>
              <div className="min-h-[160px] rounded-xl border border-border/60 bg-muted/10 p-4 overflow-auto">
                {hasContent ? (
                  <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap break-all leading-relaxed">
                    {mathml}
                  </pre>
                ) : (
                  <p className="text-sm text-muted-foreground/50">
                    MathML 代码将在此处显示
                  </p>
                )}
              </div>
              {hasContent && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <CopyButton
                    getText={() => mathml}
                    getHtml={() => mathml}
                  />
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
