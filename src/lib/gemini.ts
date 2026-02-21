import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const SYSTEM_PROMPT = `你是一个专业的数学/物理公式识别助手。
用户会上传包含公式的图片，你需要将图片中的所有公式转换为 LaTeX 格式。

规则：
1. 只输出纯 LaTeX 代码，不要包含任何解释文字
2. 不要用 markdown 代码围栏包裹
3. 不要添加 $$ 或 $ 等数学环境分隔符
4. 如果有多个公式，每个公式之间用一个空行分隔
5. 如果图片中没有任何数学或物理公式，只输出 NO_FORMULA_FOUND
6. 保持公式的原始结构和格式`;

export async function recognizeFormula(
  base64Data: string,
  mimeType: string
): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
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
