import { SITE_URL } from "@/lib/constants";
import type { TeamReport } from "./report";

/** 团队说明书纯文本（Markdown），供一键复制 */
export function buildTeamMarkdown(report: TeamReport): string {
  const lines: string[] = ["# NMTI 团队说明书", ""];

  lines.push(`## 成员（${report.members.length} 人）`, "");
  for (const m of report.members) {
    const tags = m.tagLabels.length > 0 ? ` · ${m.tagLabels.map((t) => `#${t}`).join(" ")}` : "";
    lines.push(`- **${m.code}**「${m.nickname}」· ${m.alias}${tags}`);
  }
  lines.push("");

  const roles = report.roleStats.filter((r) => r.members.length > 0);
  if (roles.length > 0) {
    lines.push("## 角色分布", "");
    for (const r of roles) {
      lines.push(`- ${r.name} ×${r.members.length}：${r.members.map((m) => m.code).join("、")}`);
    }
    lines.push("");
  }

  for (const section of report.sections) {
    lines.push(`## ${section.title}`, "");
    if (section.paragraphs) {
      for (const p of section.paragraphs) lines.push(p, "");
    }
    if (section.items) {
      for (const item of section.items) lines.push(`- ${item}`);
      lines.push("");
    }
  }

  if (report.frictionPairs.length > 0) {
    lines.push("## 高摩擦预警", "");
    for (const p of report.frictionPairs) {
      lines.push(`- ${p.a.code} × ${p.b.code} · 协作指数 ${p.score}（${p.band}）：${p.note}`);
    }
    lines.push("");
  }

  lines.push(`—— 由 NMTI 生成 · ${SITE_URL}/team`);
  return lines.join("\n");
}