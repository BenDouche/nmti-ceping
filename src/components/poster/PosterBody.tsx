import type { ManualSection, NmtiResult } from "@/lib/quiz/result";
import type { PosterTemplateId } from "@/lib/poster/poster-config";
import { TemplateBadge } from "./TemplateBadge";
import { TemplateManual } from "./TemplateManual";

type Props = {
  result: NmtiResult;
  templateId: PosterTemplateId;
  qrUrl: string;
  sections: ManualSection[];
};

/** 按模板 id 派发到具体版式；分享页与结果页预渲染共用同一份，保证缓存与现场生成的图一致 */
export function PosterBody({ result, templateId, qrUrl, sections }: Props) {
  if (templateId === "manual") {
    return <TemplateManual result={result} sections={sections} qrUrl={qrUrl} />;
  }
  return <TemplateBadge result={result} qrUrl={qrUrl} />;
}
