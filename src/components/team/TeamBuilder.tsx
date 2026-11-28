"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QRCodeBlock } from "@/components/poster/QRCodeBlock";
import { ManualView } from "@/components/result/ManualView";
import { SITE_URL } from "@/lib/constants";
import { downloadBlob, exportPosterBlob } from "@/lib/poster/export-png";
import { runtimeExportCaps, waitForImages } from "@/lib/poster/export-runtime";
import { resolvePixelRatio } from "@/lib/platform";
import {
  EXPORT_PIXEL_RATIO,
  POSTER_SIZES,
  posterQrPath,
} from "@/lib/poster/poster-config";
import { PosterShell } from "@/components/poster/PosterShell";
import { useResultStore } from "@/lib/store/result-store";
import { useTeamStore } from "@/lib/store/team-store";
import {
  codeToMember,
  resultToMember,
  type NmtiMember,
} from "@/lib/share/nmti-code";
import { extractCodesFromInput, teamJoinUrl } from "@/lib/share/url";
import { buildTeamReport, TEAM_MEMBER_LIMIT } from "@/lib/team/report";
import { buildTeamMarkdown } from "@/lib/team/team-text";
import { MemberChip } from "./MemberChip";
import { TeamHeatmap } from "./TeamHeatmap";
import { TeamPairList } from "./TeamPairList";
import { TeamPoster } from "./TeamPoster";
import { TeamRoleChart } from "./TeamRoleChart";

type RowFeedback = { line: string; ok: boolean; error?: string };

const POSTER_SIZE = POSTER_SIZES.portrait;

export function TeamBuilder() {
  const hydrated = useTeamStore((s) => s.hydrated);
  const members = useTeamStore((s) => s.members);
  const hydrate = useTeamStore((s) => s.hydrate);
  const addMembers = useTeamStore((s) => s.addMembers);
  const removeMember = useTeamStore((s) => s.removeMember);
  const clear = useTeamStore((s) => s.clear);

  const resultHydrated = useResultStore((s) => s.hydrated);
  const currentResult = useResultStore((s) => s.current);
  const hydrateResult = useResultStore((s) => s.hydrate);

  const exportRef = useRef<HTMLDivElement>(null);
  /** 预览用对象 URL，换图与卸载时释放，避免移动端内存堆积 */
  const previewUrlRef = useRef<string | null>(null);
  /** 生成序号：成员变化后旧任务完成时序号已变，直接丢弃结果 */
  const generationSeq = useRef(0);
  /** 进行中的生成任务：复用同一 Promise，避免重复导出 */
  const inFlightRef = useRef<Promise<File | null> | null>(null);

  const [pasteText, setPasteText] = useState("");
  const [rows, setRows] = useState<RowFeedback[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [selfAdded, setSelfAdded] = useState(false);
  const [preparing, setPreparing] = useState(false);
  /** 已生成的分享文件：点「分享到…」时可直接在手势内使用 */
  const [preparedFile, setPreparedFile] = useState<File | null>(null);
  /** 已生成的图片对象 URL：用于 <img> 长按保存，不占用大体积 base64 */
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
    hydrateResult();
  }, [hydrate, hydrateResult]);

  /** 成员指纹拼接：成员增减或替换即视为海报内容变化，需重新生成 */
  const memberSignature = members.map((m) => m.fingerprint).join(",");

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

  /**
   * 生成团队海报：产出 Blob → 预览对象 URL + 可下载可分享的 File。
   * 全程不产出超长 dataURL，规避 iOS 内存与下载限制。
   */
  const prepareImage = useCallback((): Promise<File | null> => {
    const node = exportRef.current;
    if (!node) return Promise.resolve(null);
    if (inFlightRef.current) return inFlightRef.current;
    const seq = generationSeq.current + 1;
    generationSeq.current = seq;
    setPreparing(true);
    const filename = `NMTI-TEAM-${members.length}人.png`;
    const promise = (async (): Promise<File | null> => {
      try {
        await waitForImages(node);
        const blob = await exportPosterBlob(node, {
          width: POSTER_SIZE.width,
          height: POSTER_SIZE.height,
          pixelRatio: resolvePixelRatio(
            POSTER_SIZE.width,
            POSTER_SIZE.height,
            EXPORT_PIXEL_RATIO,
            runtimeExportCaps(),
          ),
          backgroundColor: "#F4F1E8",
        });
        if (seq !== generationSeq.current) return null;
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
        const url = URL.createObjectURL(blob);
        previewUrlRef.current = url;
        setPreviewImage(url);
        const file = new File([blob], filename, { type: "image/png" });
        setPreparedFile(file);
        return file;
      } catch {
        if (seq === generationSeq.current) {
          setExportError("图片生成失败，请再试一次。");
        }
        return null;
      } finally {
        if (seq === generationSeq.current) {
          setPreparing(false);
          inFlightRef.current = null;
        }
      }
    })();
    inFlightRef.current = promise;
    return promise;
  }, [members.length]);

  // 成员变化后旧图作废：作废进行中的任务并清空已备文件，避免导出到上一份名单
  useEffect(() => {
    generationSeq.current += 1;
    inFlightRef.current = null;
    setPreparedFile(null);
    setPreviewImage(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, [memberSignature]);

  // 有成员后立即预生成，去掉防抖空等，使下载与分享无需等待
  useEffect(() => {
    if (!hydrated || members.length === 0 || preparedFile) return;
    void prepareImage();
  }, [hydrated, memberSignature, members.length, preparedFile, prepareImage]);

  const report = useMemo(() => buildTeamReport(members), [members]);
  const joinUrl = useMemo(
    () => teamJoinUrl(members.map((m) => m.shareCode), SITE_URL),
    [members],
  );
  const qrUrl = posterQrPath("TEAM", SITE_URL);

  function handleParse() {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setRows(null);
      return;
    }
    const feedback: RowFeedback[] = [];
    const valid: NmtiMember[] = [];
    for (const line of lines) {
      const codes = extractCodesFromInput(line);
      if (codes.length === 0) {
        feedback.push({ line, ok: false, error: "这行是空的" });
        continue;
      }
      for (const code of codes) {
        const decoded = codeToMember(code);
        if (decoded.ok) {
          valid.push(decoded.member);
          feedback.push({ line, ok: true });
        } else {
          feedback.push({ line, ok: false, error: decoded.error });
        }
      }
    }
    addMembers(valid);
    setRows(feedback);
    setPasteText("");
  }

  function handleAddSelf() {
    if (!currentResult) return;
    const member = resultToMember(currentResult);
    if (!member) return;
    addMembers([member]);
    setSelfAdded(true);
  }

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(buildTeamMarkdown(report));
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      setExportError("剪贴板不可用，请手动复制。");
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setExportError("剪贴板不可用，请手动复制。");
    }
  }

  /** 下载团队海报：仅鼠标设备显示；优先用已准备的 Blob（不依赖超长 dataURL） */
  async function handleDownload() {
    setBusy(true);
    setExportError(null);
    try {
      const file = preparedFile ?? (await prepareImage());
      if (!file) throw new Error("图片未就绪");
      downloadBlob(file, file.name);
    } catch {
      setExportError("导出失败了，请再试一次。");
    } finally {
      setBusy(false);
    }
  }

  /**
   * 分享：必须在用户手势内同步调用 navigator.share。
   * 图片已自动预生成，这里不再 await，规避 iOS 手势授权过期导致的首次必失败。
   */
  function handleShare() {
    if (!preparedFile) {
      setExportError("图片正在准备，请稍候再点「分享到…」。");
      return;
    }
    navigator
      .share({ files: [preparedFile], text: buildTeamMarkdown(report) })
      .catch((err: unknown) => {
        if ((err as { name?: string } | undefined)?.name === "AbortError") return;
        setExportError("分享没有完成，请再试一次。");
      });
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-cattle">
        正在读取你的团队…
      </div>
    );
  }

  const canAddSelf = resultHydrated && Boolean(currentResult);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-12">
      <p className="nmti-label">Team Manual</p>
      <h1 className="nmti-section-title mt-2">团队说明书</h1>
      <p className="mt-3 leading-relaxed text-cattle">
        把同事的 NMTI 码粘进下面的框里，拼出一份团队说明书：谁是什么角色、怎么搭、雷区在哪。
        所有数据只存在你自己的浏览器，不会上传到任何服务器。
      </p>

      {/* 加入成员 */}
      <section className="nmti-card mt-8 p-6">
        <p className="nmti-label">加入成员</p>
        <p className="mt-2 text-sm text-cattle">
          一行一个 NMTI 码（最多 {TEAM_MEMBER_LIMIT} 人），也支持直接粘贴整个分享链接。
        </p>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder={"粘贴 NMTI 码，一行一个\n例如：NIQgwEwNgQ..."}
          className="mt-3 w-full resize-y border-2 border-ink bg-paper p-3 font-mono text-xs outline-none focus:bg-white"
        />
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" onClick={handleParse} className="nmti-btn-primary">
            解析并加入
          </button>
          {canAddSelf ? (
            <button
              type="button"
              onClick={handleAddSelf}
              disabled={selfAdded}
              className="nmti-btn-ghost"
            >
              {selfAdded ? "已加入 ✓" : "把我自己加进来"}
            </button>
          ) : (
            <Link href="/quiz" className="nmti-btn-ghost">
              先测我自己
            </Link>
          )}
        </div>

        {rows ? (
          <ul className="mt-4 grid gap-1.5">
            {rows.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className={r.ok ? "font-black text-ink" : "font-black text-hot"}>
                  {r.ok ? "✓ 已识别" : "✕ 失败"}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-cattle">
                  {r.line}
                </span>
                {r.error ? <span className="text-xs text-hot">{r.error}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {members.length === 0 ? (
        <div className="nmti-card mt-6 p-8 text-center">
          <p className="font-bold">还没有成员。</p>
          <p className="mt-2 text-cattle">
            先去测出自己的 NMTI 码，或者把同事发来的码粘到上面的框里。
          </p>
          <Link href="/quiz" className="nmti-btn-primary mt-5">
            开始测我的牛马型号
          </Link>
        </div>
      ) : (
        <>
          {/* 成员列表 */}
          <section className="mt-10">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="nmti-label">成员</p>
                <h2 className="nmti-section-title mt-2">{members.length} 人小队</h2>
              </div>
              <button
                type="button"
                onClick={clear}
                className="nmti-btn-ghost px-3 py-2 text-sm"
              >
                清空
              </button>
            </div>
            <div className="mt-5 grid gap-3">
              {members.map((m) => (
                <MemberChip key={m.fingerprint} member={m} onRemove={removeMember} />
              ))}
            </div>
          </section>

          {/* 邀请同事 */}
          <section className="nmti-card mt-10 bg-warn p-6">
            <p className="nmti-label">邀请同事</p>
            <p className="mt-2 text-sm">
              把这个链接发给同事，对方打开就能把这 {members.length} 人加进 TA 的团队说明书。
            </p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <QRCodeBlock value={joinUrl} size={140} />
              <div className="min-w-0 flex-1">
                <code className="block select-all break-all border-2 border-ink bg-white px-3 py-2 font-mono text-xs">
                  {joinUrl}
                </code>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="nmti-btn-ghost mt-3 px-4 py-2 text-sm"
                >
                  {copiedLink ? "已复制 ✓" : "复制邀请链接"}
                </button>
              </div>
            </div>
          </section>

          {/* 角色分布 */}
          <section className="mt-10">
            <p className="nmti-label">角色分布</p>
            <h2 className="nmti-section-title mt-2">谁在队伍里扮演什么</h2>
            <div className="nmti-card mt-5 overflow-x-auto p-6">
              <div className="min-w-[420px]">
                <TeamRoleChart roleStats={report.roleStats} />
              </div>
            </div>
          </section>

          {/* 协作搭档 */}
          <section className="mt-10">
            <p className="nmti-label">协作矩阵</p>
            <h2 className="nmti-section-title mt-2">最佳拍档 Top3</h2>
            <div className="mt-5">
              <TeamPairList pairs={report.bestPairs} emptyText="至少两个人才能算出拍档。" />
            </div>
          </section>

          <section className="mt-10">
            <p className="nmti-label">协作矩阵</p>
            <h2 className="nmti-section-title mt-2">高摩擦预警 Top3</h2>
            <div className="mt-5">
              <TeamPairList
                pairs={report.frictionPairs}
                emptyText="至少两个人才能算出摩擦。"
              />
            </div>
          </section>

          {/* 热力图 */}
          <section className="mt-10">
            <p className="nmti-label">大家的雷区</p>
            <h2 className="nmti-section-title mt-2">15 维 × 成员</h2>
            <p className="mt-2 text-sm text-cattle">
              颜色越红表示这一维越高。带 <span className="font-black text-alert">!</span>{" "}
              的维度有至少一半成员处于极值，已写进下面的团队规范建议。
            </p>
            <div className="nmti-card mt-5 p-4">
              <TeamHeatmap members={members} dimStats={report.dimStats} />
            </div>
          </section>

          {/* 团队说明书 */}
          <section className="mt-10">
            <p className="nmti-label">团队说明书</p>
            <h2 className="nmti-section-title mt-2">How to work with us</h2>
            <div className="mt-5">
              <ManualView sections={report.sections} />
            </div>
          </section>

          {/* 导出 */}
          <section className="nmti-card mt-10 p-6">
            <p className="nmti-label">导出与分享</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownload}
                disabled={busy}
                className="nmti-btn-primary nmti-hover-only"
              >
                {busy ? "处理中…" : "下载团队海报"}
              </button>
              {typeof navigator !== "undefined" &&
              typeof navigator.share === "function" ? (
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={busy || preparing}
                  className="nmti-btn-ghost"
                >
                  分享到…
                </button>
              ) : null}
              <button type="button" onClick={handleCopyText} className="nmti-btn-ghost">
                {copiedText ? "已复制 ✓" : "复制纯文本说明书"}
              </button>
            </div>
            {exportError ? (
              <p className="mt-3 border-2 border-ink bg-white px-3 py-2 text-sm font-bold text-hot">
                {exportError}
              </p>
            ) : null}
            {previewImage ? (
              <div className="mt-4 border-2 border-ink bg-white p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewImage}
                  alt="可长按保存的 NMTI 团队海报"
                  className="mx-auto block w-full max-w-xs border border-ink/20"
                />
                <p className="mt-2 text-sm font-bold text-cattle">
                  手机端长按图片即可保存到相册；电脑端点上方「下载团队海报」保存
                </p>
              </div>
            ) : preparing ? (
              <p className="mt-4 text-sm font-bold text-cattle">正在准备图片…</p>
            ) : null}
          </section>

          {/*
            离屏导出节点：保持 1080 宽、绝不缩放的原始 DOM。
            放在视口原点并用 0 尺寸容器裁剪，规避 Safari 对“视口外元素”渲染为空白的问题。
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
              width={POSTER_SIZE.width}
              height={POSTER_SIZE.height}
              backgroundColor="#F4F1E8"
            >
              <TeamPoster report={report} qrUrl={qrUrl} />
            </PosterShell>
          </div>
        </>
      )}
    </div>
  );
}