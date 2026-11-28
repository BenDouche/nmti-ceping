"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_URL } from "@/lib/constants";
import { resolvePixelRatio } from "@/lib/platform";
import type { ManualSection, NmtiResult } from "@/lib/quiz/result";
import {
  EXPORT_PIXEL_RATIO,
  POSTER_SIZES,
  POSTER_TEMPLATES,
  POSTER_TEMPLATE_LIST,
  posterFileName,
  posterQrPath,
  type PosterTemplateId,
} from "@/lib/poster/poster-config";
import { exportPosterBlob } from "@/lib/poster/export-png";
import { runtimeExportCaps, waitForImages } from "@/lib/poster/export-runtime";
import { readPosterCache, writePosterCache } from "@/lib/poster/poster-cache";
import { PosterBody } from "./PosterBody";
import { PosterShell } from "./PosterShell";

type Props = {
  result: NmtiResult;
  /** 已叠加说明书草稿的章节，与分享页现场生成所用的完全一致 */
  sections: ManualSection[];
  /** 说明书草稿指纹，缓存键的一部分 */
  fingerprint: string;
};

/** 空闲时段执行：优先 requestIdleCallback，Safari 等不支持时退回短延时 */
function scheduleIdle(task: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(task, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, 200);
  return () => window.clearTimeout(id);
}

/**
 * 结果页后台预渲染：首屏稳定后，在空闲时段把各模板海报逐张渲染进内存缓存。
 * 串行执行（一次只挂一棵离屏 DOM）、每张完成即卸载离屏 DOM 只留图片、
 * 失败静默降级（分享页改为现场生成），不与首屏抢资源。
 */
export function PosterPrewarm({ result, sections, fingerprint }: Props) {
  const exportRef = useRef<HTMLDivElement>(null);
  /** 当前正在渲染的模板；null 表示未挂离屏 DOM（空闲或已全部完成） */
  const [activeId, setActiveId] = useState<PosterTemplateId | null>(null);
  /** 待渲染队列（串行消费） */
  const pendingRef = useRef<PosterTemplateId[]>([]);
  const disposedRef = useRef(false);

  // 挂载后确定队列：已命中缓存的模板跳过，全部命中则不做任何事
  useEffect(() => {
    disposedRef.current = false;
    pendingRef.current = POSTER_TEMPLATE_LIST.map((t) => t.id).filter(
      (id) => !readPosterCache(result.code, id, fingerprint),
    );
    if (pendingRef.current.length === 0) return;
    const cancel = scheduleIdle(() => {
      if (disposedRef.current) return;
      setActiveId(pendingRef.current.shift() ?? null);
    });
    return () => {
      disposedRef.current = true;
      cancel();
    };
  }, [result.code, fingerprint]);

  // 渲染当前模板 → 导出进缓存 → 卸载离屏 DOM 并排队下一张
  useEffect(() => {
    if (!activeId) return;
    const node = exportRef.current;
    if (!node) return;
    const templateId = activeId;
    let cancelled = false;
    const size = POSTER_SIZES.portrait;

    void (async () => {
      try {
        await waitForImages(node);
        const blob = await exportPosterBlob(node, {
          width: size.width,
          height: size.height,
          pixelRatio: resolvePixelRatio(
            size.width,
            size.height,
            EXPORT_PIXEL_RATIO,
            runtimeExportCaps(),
          ),
          backgroundColor: POSTER_TEMPLATES[templateId].background,
        });
        if (cancelled) return;
        writePosterCache(
          result.code,
          templateId,
          fingerprint,
          new File([blob], posterFileName(result.code, result.alias), {
            type: "image/png",
          }),
        );
      } catch {
        /* 预渲染失败静默降级：分享页会改为现场生成 */
      } finally {
        if (cancelled) return;
        setActiveId(null);
        const next = pendingRef.current.shift();
        if (next) {
          scheduleIdle(() => {
            if (!disposedRef.current) setActiveId(next);
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeId, result.code, result.alias, fingerprint]);

  if (!activeId) return null;

  const size = POSTER_SIZES.portrait;
  const template = POSTER_TEMPLATES[activeId];
  const qrUrl = posterQrPath(result.code, SITE_URL);

  // 离屏导出节点：与分享页同款——固定在视口原点、0 尺寸裁剪，规避 Safari 视口外渲染空白
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
      }}
    >
      <PosterShell
        ref={exportRef}
        width={size.width}
        height={size.height}
        backgroundColor={template.background}
      >
        <PosterBody result={result} templateId={activeId} qrUrl={qrUrl} sections={sections} />
      </PosterShell>
    </div>
  );
}
