import LZString from "lz-string";
import { z } from "zod";

export const PAYLOAD_VERSION = 1;

/**
 * 分享 payload 契约（对应方案 §4.7）。
 * 全部字段短名以压缩体积；15 维分量化到 0–15 整数。
 */
export const resultPayloadSchema = z.object({
  v: z.literal(PAYLOAD_VERSION),
  c: z.string().min(2).max(8),
  s: z.array(z.number().int().min(0).max(15)).length(15),
  g: z.array(z.string().min(1).max(48)).max(6),
  n: z.string().min(1).max(8).optional(),
  t: z.number().int().nonnegative(),
});

export type ResultPayload = z.infer<typeof resultPayloadSchema>;

export type DecodeResult =
  | { ok: true; payload: ResultPayload }
  | { ok: false; error: string };

/**
 * 校验位分隔符：`.` 不在 LZ-string URL-safe 字母表内，
 * 也不会与组队成员分隔符 `~` 冲突。
 */
const CHECK_SEPARATOR = ".";

/**
 * 由压缩正文算出 2 位 base36 校验码（按位加权求和）。
 * 目的：把「复制时缺字 / 被手动改过」的码挡在解析前，给出可读错误而非白屏。
 */
export function checksumOf(body: string): string {
  let sum = 0;
  for (let i = 0; i < body.length; i += 1) {
    sum = (sum + body.charCodeAt(i) * (i + 1)) % 1296;
  }
  return sum.toString(36).padStart(2, "0");
}

/** 编码：LZ-string URL-safe 压缩（单人约 55–90 字符）+ 末尾 2 位校验码 */
export function encodePayload(payload: ResultPayload): string {
  const body = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
  return `${body}${CHECK_SEPARATOR}${checksumOf(body)}`;
}

/**
 * 解码：任何异常都返回结构化错误，绝不抛错、绝不白屏。
 * v 不匹配 → 交给后续 migrate（v1 暂无历史版本）。
 */
export function decodePayload(code: string): DecodeResult {
  const trimmed = code.trim();
  if (!trimmed) return { ok: false, error: "这是空码" };

  // 先验校验位，再解压：缺校验位或校验位对不上都直接报错。
  const sepIndex = trimmed.lastIndexOf(CHECK_SEPARATOR);
  if (sepIndex <= 0) {
    return { ok: false, error: "这段码不完整，可能复制时漏了末尾的校验位" };
  }
  const body = trimmed.slice(0, sepIndex);
  const check = trimmed.slice(sepIndex + 1).toLowerCase();
  if (check !== checksumOf(body)) {
    return { ok: false, error: "校验位对不上，这段码可能被改过或复制缺字" };
  }

  let json: string | null = null;
  try {
    json = LZString.decompressFromEncodedURIComponent(body);
  } catch {
    json = null;
  }
  if (!json) return { ok: false, error: "无法解析这段码" };

  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, error: "这段码的数据已损坏" };
  }

  const parsed = resultPayloadSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "版本或结构与当前不兼容" };

  return { ok: true, payload: parsed.data };
}