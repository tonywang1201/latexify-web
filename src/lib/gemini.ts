import { GoogleGenAI } from "@google/genai";

// --- Key pool setup ---
const apiKeys = (() => {
  const multi = process.env.GEMINI_API_KEYS;
  if (multi) return multi.split(",").map((k) => k.trim()).filter(Boolean);
  const single = process.env.GEMINI_API_KEY;
  if (single) return [single.trim()];
  return [];
})();

const clients = apiKeys.map((key) => new GoogleGenAI({ apiKey: key }));

// --- Model priority (higher quality first) ---
const MODEL_PRIORITY = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

// --- Prompt ---
const SYSTEM_PROMPT = `你是一个专业的数学/物理公式识别助手。
用户会上传包含公式的图片，你需要将图片中的所有公式转换为 LaTeX 格式。

规则：
1. 只输出纯 LaTeX 代码，不要包含任何解释文字
2. 不要用 markdown 代码围栏包裹
3. 不要添加 $$ 或 $ 等数学环境分隔符
4. 如果有多个公式，每个公式之间用一个空行分隔
5. 如果图片中没有任何数学或物理公式，只输出 NO_FORMULA_FOUND
6. 保持公式的原始结构和格式`;

export function hasApiKeys(): boolean {
  return clients.length > 0;
}

export class QuotaExhaustedError extends Error {
  constructor() {
    super("所有 API Key 的每日额度已用尽");
    this.name = "QuotaExhaustedError";
  }
}

/** Check if an error is a rate limit (429) or quota exceeded error */
function isRateLimitError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message;
  return msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED");
}

/** Try a single API call with the given client and model */
async function tryGenerate(
  client: GoogleGenAI,
  model: string,
  base64Data: string,
  mimeType: string
): Promise<string> {
  const response = await client.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: "请识别这张图片中的所有数学/物理公式，转换为 LaTeX 格式。" },
        ],
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
    },
  });

  const text = response.text?.trim() ?? "";

  // Strip markdown code fences if present
  return text
    .replace(/^```(?:latex|tex|math)?\s*\n?/i, "")
    .replace(/\n?```\s*$/i, "")
    .trim();
}

/**
 * Recognize formula with automatic fallback.
 * Tries each Key × Model combination in priority order.
 * On 429/quota errors, falls through to the next slot.
 * Non-rate-limit errors are thrown immediately.
 */
export async function recognizeFormula(
  base64Data: string,
  mimeType: string
): Promise<string> {
  let lastError: unknown;

  for (let i = 0; i < clients.length; i++) {
    for (const model of MODEL_PRIORITY) {
      try {
        const result = await tryGenerate(clients[i], model, base64Data, mimeType);
        console.log(`[gemini] OK key=#${i} model=${model}`);
        return result;
      } catch (error) {
        if (isRateLimitError(error)) {
          console.log(`[gemini] 429 key=#${i} model=${model}, trying next...`);
          lastError = error;
          continue;
        }
        // Non-rate-limit error (network, invalid key, etc.) — throw immediately
        throw error;
      }
    }
  }

  // All Key × Model combinations exhausted
  console.error("[gemini] All slots exhausted:", lastError);
  throw new QuotaExhaustedError();
}
