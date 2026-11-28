/** `~` 不在 LZ-string URL-safe 字母表中，可安全做成员分隔符 */
export const TEAM_MEMBER_SEPARATOR = "~";

/** 单人回放链接：/r#<code>（payload 只走 hash，永不进服务端 URL） */
export function nmtiReplayHash(code: string): string {
  return `#${code}`;
}

export function nmtiReplayUrl(code: string, siteUrl: string): string {
  return `${siteUrl}/r${nmtiReplayHash(code)}`;
}

/** 组队加入链接：/team/join#m=<c1>~<c2>~<c3> */
export function teamJoinHash(codes: string[]): string {
  return `m=${codes.filter(Boolean).join(TEAM_MEMBER_SEPARATOR)}`;
}

export function teamJoinUrl(codes: string[], siteUrl: string): string {
  return `${siteUrl}/team/join#${teamJoinHash(codes)}`;
}

/** 解析 /team/join 的 hash，返回码数组（非法输入返回空数组） */
export function parseTeamHash(hash: string): string[] {
  const h = hash.replace(/^#/, "");
  if (!h.startsWith("m=")) return [];
  return h
    .slice(2)
    .split(TEAM_MEMBER_SEPARATOR)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * 从用户粘贴的内容里提取 NMTI 码：
 * 兼容纯码、完整分享链接（/r#<code>）、组队链接（#m=<c1>~<c2>）。
 */
export function extractCodesFromInput(raw: string): string[] {
  let s = raw.trim();
  if (!s) return [];
  const hashIdx = s.lastIndexOf("#");
  if (hashIdx >= 0) s = s.slice(hashIdx + 1);
  try {
    s = decodeURIComponent(s);
  } catch {
    /* 保留原文 */
  }
  return parseTeamHash(`#${s}`).length > 0
    ? parseTeamHash(`#${s}`)
    : [s.trim()].filter(Boolean);
}