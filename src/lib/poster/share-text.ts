import { SITE_URL } from "@/lib/constants";
import type { NmtiResult } from "@/lib/quiz/result";

/** 海报/结果页共用的分享文案 */
export function buildShareText(result: NmtiResult): string {
  const tags = result.tags.map((t) => `#${t.label}`).join(" ");
  const tagPart = tags ? `，标签：${tags}` : "";
  return `我测出 ${result.code}「${result.nickname}」${tagPart}。你是哪种牛马？→ ${SITE_URL}/quiz?from=${result.code}`;
}