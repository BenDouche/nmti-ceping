import type { ManualSection } from "@/lib/quiz/result";

/** 说明书的紧凑摘要：每条列表最多 3 条，文本最多 2 段，保证塞进一张竖版海报 */
export function panelLines(section: ManualSection): string[] {
  if (section.kind === "text") return (section.paragraphs ?? []).slice(0, 2);
  return (section.items ?? []).slice(0, 3);
}

/**
 * 中部面板的内容行预算（2 列布局，按「行」计费：每行取左右两面板中较高者）。
 * 加了主角图后竖版空间紧张，6 个面板全放满时会把中部内容挤出可用高度。
 * 取值依据：走真实评分链路采样 6000 组作答，成本分布 17–23，最大 23；
 * 注入该最贵结果实测「成本 23 → 面板区高 731px、零溢出、6 面板全留」。
 * 故预算定 23：真实内容零裁剪，仅超出预算的异常超长内容才裁末段行数、裁空则少放面板。
 */
export const MANUAL_CONTENT_LINE_BUDGET = 23;
/** 面板内容区单行容纳的中文字数（fontSize 19，内容宽约 438px） */
const CHARS_PER_LINE_TEXT = 22;
const CHARS_PER_LINE_LIST = 20;

/** 估算一段文本的视觉行数（中文字宽近似，用于判断换行占位） */
function estimateVisualLines(text: string, charsPerLine: number): number {
  return Math.max(1, Math.ceil(text.length / charsPerLine));
}

export type ManualPanel = { section: ManualSection; lines: string[] };

/** 单个面板的内容成本（估算视觉行数合计，不含标题） */
export function panelCost(panel: ManualPanel): number {
  const charsPerLine = panel.section.kind === "list" ? CHARS_PER_LINE_LIST : CHARS_PER_LINE_TEXT;
  return panel.lines.reduce(
    (sum, line) => sum + estimateVisualLines(line.replace(/\*\*/g, ""), charsPerLine),
    0,
  );
}

/** 网格总成本：每行取左右两面板中较高者（对应 grid-cols-2 的真实行高） */
export function gridCost(panels: ManualPanel[]): number {
  let total = 0;
  for (let i = 0; i < panels.length; i += 2) {
    const right = panels[i + 1];
    total += Math.max(panelCost(panels[i]), right ? panelCost(right) : 0);
  }
  return total;
}

/** 取前 6 个有内容的面板（2×3 布局） */
export function pickPanels(sections: ManualSection[]): ManualPanel[] {
  const picked: ManualPanel[] = [];
  for (const section of sections) {
    if (picked.length >= 6) break;
    const lines = panelLines(section);
    if (lines.length > 0) picked.push({ section, lines });
  }
  return picked;
}

/**
 * 按行预算挑选面板：超出预算先裁末段面板的行数，裁空则整块少放。
 * 纯函数，便于单元测试。
 */
export function selectManualPanels(
  sections: ManualSection[],
  budget = MANUAL_CONTENT_LINE_BUDGET,
): ManualPanel[] {
  const picked = pickPanels(sections);
  let guard = 0;
  while (picked.length > 0 && gridCost(picked) > budget && guard < 32) {
    guard += 1;
    const last = picked[picked.length - 1];
    if (last.lines.length > 1) last.lines = last.lines.slice(0, -1);
    else picked.pop();
  }
  return picked;
}
