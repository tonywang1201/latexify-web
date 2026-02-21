"use client";

import { useState, useCallback } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  getText: () => string;
  getHtml?: () => string;
  className?: string;
}

export function CopyButton({ getText, getHtml, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      if (getHtml) {
        // Copy both HTML and plain text for MathML
        const htmlBlob = new Blob([getHtml()], { type: "text/html" });
        const textBlob = new Blob([getText()], { type: "text/plain" });
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": htmlBlob,
            "text/plain": textBlob,
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(getText());
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement("textarea");
      textarea.value = getText();
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [getText, getHtml]);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={`size-8 cursor-pointer ${className ?? ""}`}
      onClick={handleCopy}
    >
      <div className="relative size-4">
        <Copy
          className={`size-4 absolute inset-0 transition-all duration-300 ${
            copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
          }`}
        />
        <Check
          className={`size-4 absolute inset-0 transition-all duration-300 text-green-500 ${
            copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
          }`}
        />
      </div>
      <span className="sr-only">复制</span>
    </Button>
  );
}
