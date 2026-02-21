import { NextRequest, NextResponse } from "next/server";
import { recognizeFormula } from "@/lib/gemini";

// Simple in-memory rate limiter: per IP, max 6 requests per minute
const rateMap = new Map<string, number[]>();
const MAX_PER_MINUTE = 6;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateMap.get(ip) ?? [];
  // Keep only timestamps within the last 60s
  const recent = timestamps.filter((t) => now - t < 60_000);
  if (recent.length >= MAX_PER_MINUTE) {
    rateMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateMap.set(ip, recent);
  return false;
}

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateMap) {
    const recent = timestamps.filter((t) => now - t < 60_000);
    if (recent.length === 0) rateMap.delete(ip);
    else rateMap.set(ip, recent);
  }
}, 5 * 60_000);

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "请求太频繁，请稍后再试（每分钟最多 6 次）" },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { image, mimeType } = body as {
      image: string;
      mimeType: string;
    };

    if (!image || !mimeType) {
      return NextResponse.json(
        { error: "缺少图片数据或 MIME 类型" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "服务端未配置 API Key" },
        { status: 500 }
      );
    }

    const latex = await recognizeFormula(image, mimeType);

    if (latex === "NO_FORMULA_FOUND") {
      return NextResponse.json(
        { error: "未在图片中识别到公式" },
        { status: 400 }
      );
    }

    return NextResponse.json({ latex });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "识别公式时发生未知错误";

    if (message.includes("429") || message.includes("quota")) {
      return NextResponse.json(
        { error: "API 调用频率超限，请稍后再试" },
        { status: 429 }
      );
    }

    console.error("Formula recognition error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
