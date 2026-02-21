"use client";

import { useState, useCallback } from "react";

interface RecognitionState {
  status: "idle" | "uploading" | "recognizing" | "done" | "error";
  imagePreview: string | null;
  latex: string;
  error: string | null;
}

export function useFormulaRecognition() {
  const [state, setState] = useState<RecognitionState>({
    status: "idle",
    imagePreview: null,
    latex: "",
    error: null,
  });

  const recognize = useCallback(async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: "文件大小不能超过 10MB",
      }));
      return;
    }

    const preview = URL.createObjectURL(file);

    setState({
      status: "uploading",
      imagePreview: preview,
      latex: "",
      error: null,
    });

    try {
      const base64 = await fileToBase64(file);

      setState((prev) => ({ ...prev, status: "recognizing" }));

      const res = await fetch("/api/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64,
          mimeType: file.type,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setState((prev) => ({
          ...prev,
          status: "error",
          error: data.error || "识别失败",
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        status: "done",
        latex: data.latex,
      }));
    } catch {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: "网络错误，请检查连接后重试",
      }));
    }
  }, []);

  const setLatex = useCallback((latex: string) => {
    setState((prev) => ({ ...prev, latex }));
  }, []);

  const reset = useCallback(() => {
    setState({
      status: "idle",
      imagePreview: null,
      latex: "",
      error: null,
    });
  }, []);

  return { ...state, recognize, setLatex, reset };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
