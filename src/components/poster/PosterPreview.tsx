"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_URL } from "@/lib/constants";
import { applyDraft } from "@/lib/quiz/manual-edit";
import { useResultStore } from "@/lib/store/result-store";
import { useManualStore } from "@/lib/store/manual-store";
import { isWeChatUA, resolvePixelRatio } from "@/lib/platform";
import {
  EXPORT_PIXEL_RATIO,
  POSTER_SIZES,
  POSTER_TEMPLATES,
  POSTER_TEMPLATE_LIST,
  posterFileName,
  posterQrPath,
  type PosterTemplateId,
} from "@/lib/poster/poster-config";
import { downloadBlob, exportPosterBlob } from "@/lib/poster/export-png";
import { runtimeExportCaps, waitForImages } from "@/lib/poster/export-runtime";
import {
  posterDraftFingerprint,
  readPosterCache,
  writePosterCache,
} from "@/lib/poster/poster-cache";
import { buildShareText } from "@/lib/poster/share-text";
import { NmtiLoadingMark } from "@/components/shared/NmtiLoadingMark";
import { PosterBody } from "./PosterBody";
import { PosterShell } from "./PosterShell";

export function PosterPreview() {
  const hydrated = useResultStore((s) => s.hydrated);
  const result = useResultStore((s) => s.current);
  const hydrate = useResultStore((s) => s.hydrate);
  const manualDraft = useManualStore((s) => s.draft);
  const hydrateManual = useManualStore((s) => s.hydrate);

  const exportRef = useRef<HTMLDivElement>(null);
  /** 预览用对象 URL，换图与卸载时释放，避免移动端内存堆积 */
  const previewUrlRef = useRef<string | null>(null);
  /** 生成序号：切模板后旧任务完成时序号已变，直接丢弃结果，避免旧图回写 */
  const generationSeq = useRef(0);
  /** 进行中的生成任务：同一模板下复用同一 Promise，避免重复导出 */
  const inFlightRef = useRef<{ key: string; promise: Promise<File | null> } | null>(null);

  const [templateId, setTemplateId] = useState<PosterTemplateId>("badge");
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [inWeChat, setInWeChat] = useState(false);
  /** 已生成的图片对象 URL：用于 <img> 长按保存，不占用大体积 base64 */
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  /** 已生成的分享文件：点「分享到…」时可直接在手势内使用 */
  const [preparedFile, setPreparedFile] = useState<File | null>(null);

  useEffect(() => {
    hydrate();
    hydrateManual();
  }, [hydrate, hydrateManual]);

  useEffect(() => {
    const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
    setInWeChat(isWeChatUA(ua));
    setCanShare(
      typeof navigator !== "undefined" &&
        typeof navigator.canShare === "function" &&
        typeof navigator.share === "function",
    );
  }, []);

  // 卸载时释放预览对象 URL
  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    },
    [],
  );

  /** 说明书草稿指纹：草稿一改，缓存即失效，避免取到旧文案的图 */
  const fingerprint = posterDraftFingerprint(result?.code ?? "", manualDraft);

  /**
   * 生成海报图片：产出 Blob → 预览对象 URL + 可下载可分享的 File。
   * 全程不产出超长 dataURL，规避 iOS 内存与下载限制。
   * 优先取结果页预渲染的缓存；未命中时现场导出，同一模板下复用同一 Promise。
   */
  const prepareImage = useCallback((): Promise<File | null> => {
    if (!result) return Promise.resolve(null);
    const cached = readPosterCache(result.code, templateId, fingerprint);
    if (cached) {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const url = URL.createObjectURL(cached);
      previewUrlRef.current = url;
      setPreviewImage(url);
      setPreparedFile(cached);
      return Promise.resolve(cached);
    }
    const node = exportRef.current;
    const key = `${result.code}:${templateId}:${fingerprint}`;
    if (inFlightRef.current?.key === key) return inFlightRef.current.promise;
    if (!node) return Promise.resolve(null);
    const seq = generationSeq.current + 1;
    generationSeq.current = seq;
    const size = POSTER_SIZES.portrait;
    setPreparing(true);
    const promise = (async (): Promise<File | null> => {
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
        if (seq !== generationSeq.current) return null;
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
        const url = URL.createObjectURL(blob);
        previewUrlRef.current = url;
        setPreviewImage(url);
        const file = new File([blob], posterFileName(result.code, result.alias), {
          type: "image/png",
        });
        writePosterCache(result.code, templateId, fingerprint, file);
        setPreparedFile(file);
        return file;
      } catch {
        if (seq === generationSeq.current) {
          setError("图片生成失败，请再试一次。");
        }
        return null;
      } finally {
        if (seq === generationSeq.current) {
          setPreparing(false);
          inFlightRef.current = null;
        }
      }
    })();
    inFlightRef.current = { key, promise };
    return promise;
  }, [result, templateId, fingerprint]);

  // 切换模板后旧图作废：作废进行中的任务并清空已备文件，避免下载到上一套模板
  useEffect(() => {
    generationSeq.current += 1;
    inFlightRef.current = null;
    setPreparedFile(null);
    setPreviewImage(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, [templateId]);

  // 进入页面 / 切换模板后立即预生成，去掉防抖空等，使下载与分享无需等待
  useEffect(() => {
    if (!hydrated || !result || preparedFile) return;
    void prepareImage();
  }, [hydrated, result, preparedFile, prepareImage]);

  if (!hydrated) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-24 text-center">
        <NmtiLoadingMark size={72} />
        <p className="text-cattle">正在读取你的结果…</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-cattle">还没有结果，先去测一次才能生成海报。</p>
        <Link href="/quiz" className="nmti-btn-primary mt-5">
          开始测我的牛马型号
        </Link>
      </div>
    );
  }

  const res = result;
  const size = POSTER_SIZES.portrait;
  const template = POSTER_TEMPLATES[templateId];
  const qrUrl = posterQrPath(res.code, SITE_URL);
  const filename = posterFileName(res.code, res.alias);
  const ratio = resolvePixelRatio(
    size.width,
    size.height,
    EXPORT_PIXEL_RATIO,
    runtimeExportCaps(),
  );
  const shareText = buildShareText(res);
  const manualSections = applyDraft(
    res.manual.filter((s) => s.id !== "compatibility"),
    manualDraft?.code === res.code ? manualDraft : null,
  );

  /** 下载 PNG：仅鼠标设备显示；优先用已准备的 Blob（不依赖超长 dataURL） */
  async function handleDownload() {
    setBusy(true);
    setError(null);
    try {
      const file = preparedFile ?? (await prepareImage());
      if (!file) throw new Error("图片未就绪");
      downloadBlob(file, filename);
    } catch {
      setError("导出失败了，请再试一次。");
    } finally {
      setBusy(false);
    }
  }

  /**
   * 分享：必须在用户手势内同步调用 navigator.share。
   * 图片已在上方预生成，这里不再 await，规避 iOS 手势授权过期导致的首次必失败。
   */
  function handleShare() {
    if (!preparedFile) {
      setError("图片正在准备，请稍候再点「分享到…」。");
      return;
    }
    navigator
      .share({ files: [preparedFile], text: shareText })
      .catch((err: unknown) => {
        if ((err as { name?: string } | undefined)?.name === "AbortError") return;
        setError("分享没有完成，请再试一次。");
      });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("剪贴板不可用，请手动复制上面的文案。");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-12">
      <p className="nmti-label">Poster Studio</p>
      <h1 className="nmti-section-title mt-2">生成你的分享海报</h1>
      <p className="mt-3 leading-relaxed text-cattle">
        2 套模板，导出为高清 PNG（{size.width * ratio}×{size.height * ratio}）。所有渲染都在你的浏览器里完成。
      </p>

      <section className="mt-7">
        <p className="nmti-label">选择模板</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {POSTER_TEMPLATE_LIST.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTemplateId(t.id)}
              className={`nmti-card-flat p-4 text-left ${
                templateId === t.id ? "bg-warn" : "bg-white hover:bg-paper"
              }`}
            >
              <p className="font-display text-lg font-black">{t.name}</p>
              <p className="mt-1 text-sm text-cattle">{t.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <p className="nmti-label">海报图片</p>
        <div className="nmti-card mt-3 bg-white p-3 text-center">
          {previewImage ? (
            <div className="border-2 border-ink bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage}
                alt="可长按保存的 NMTI 海报"
                className="mx-auto block w-full max-w-sm border border-ink/20"
              />
            </div>
          ) : error ? (
            <p className="py-16 text-sm font-bold text-hot">{error}</p>
          ) : (
            <div className="flex flex-col items-center gap-4 py-16">
              <NmtiLoadingMark size={76} />
              <p className="text-sm font-bold text-cattle">正在生成海报图片…</p>
            </div>
          )}
        </div>
        <p className="mt-2 text-center text-xs text-cattle">
          {inWeChat
            ? "微信内无法直接下载：长按上方图片保存到相册，或点右上角「···」→「在浏览器打开」后再下载"
            : "手机端长按上方图片即可保存到相册；电脑端点下方「下载 PNG」保存"}
        </p>
      </section>

      <section className="nmti-card mt-6 bg-warn p-6">
        <p className="nmti-label">导出与分享</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="nmti-btn-primary nmti-hover-only"
          >
            {busy ? "处理中…" : "下载 PNG"}
          </button>
          {canShare ? (
            <button
              type="button"
              onClick={handleShare}
              disabled={busy || preparing}
              className="nmti-btn-ghost"
            >
              分享到…
            </button>
          ) : null}
          <button type="button" onClick={handleCopy} className="nmti-btn-ghost">
            {copied ? "已复制 ✓" : "复制文案"}
          </button>
        </div>

        {error ? (
          <p className="mt-3 border-2 border-ink bg-white px-3 py-2 text-sm font-bold text-hot">
            {error}
          </p>
        ) : null}

        <p className="mt-3 text-sm leading-relaxed text-cattle">
          文案预览：{shareText}
        </p>
      </section>

      <div className="mt-6 flex flex-wrap gap-4 text-sm font-bold">
        <Link href="/result" className="hover:underline">
          ← 回到我的说明书
        </Link>
        <Link href="/team" className="hover:underline">
          拉同事组队 →
        </Link>
      </div>

      {/*
        离屏导出节点：保持 1080 宽、绝不缩放的原始 DOM。
        放在视口原点并用 0 尺寸容器裁剪，规避 Safari 对“视口外元素”渲染为空白的问题；
        容器本身不影响布局，也不会被截图。
      */}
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
          <PosterBody result={res} templateId={templateId} qrUrl={qrUrl} sections={manualSections} />
        </PosterShell>
      </div>
    </div>
  );
}
