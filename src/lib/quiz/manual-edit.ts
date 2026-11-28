import type { ManualSection } from "./result";

export type ManualDraft = {
  version: 1;
  code: string;
  editedAt: number;
  /** 用户确认/改写后的完整章节 */
  sections: ManualSection[];
};

/**
 * 把用户的编辑草稿叠加到算法预填的章节之上。
 * 草稿缺失时原样返回默认值；草稿多出的章节会追加，保证不丢内容。
 */
export function applyDraft(
  defaults: ManualSection[],
  draft?: ManualDraft | null,
): ManualSection[] {
  if (!draft || !Array.isArray(draft.sections) || draft.sections.length === 0) {
    return defaults;
  }
  const byId = new Map(draft.sections.map((s) => [s.id, s]));
  const merged = defaults.map((s) => byId.get(s.id) ?? s);
  for (const section of draft.sections) {
    if (!defaults.some((d) => d.id === section.id)) merged.push(section);
  }
  return merged;
}

/** 导出为 Markdown 纯文本，方便直接粘进飞书/Notion 发给同事 */
export function manualToMarkdown(
  sections: ManualSection[],
  title?: string,
): string {
  const lines: string[] = [];
  if (title) lines.push(`# ${title}`, "");
  for (const section of sections) {
    lines.push(`## ${section.title}`);
    if (section.kind === "text") {
      for (const paragraph of section.paragraphs ?? []) {
        lines.push(paragraph.replace(/\*\*/g, ""), "");
      }
    } else {
      for (const item of section.items ?? []) lines.push(`- ${item}`);
      lines.push("");
    }
  }
  return lines.join("\n").trim();
}