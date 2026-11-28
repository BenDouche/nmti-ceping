"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { NMTI_TYPES } from "@/data/types";
import { useResultStore } from "@/lib/store/result-store";

const REGULAR_CODES = NMTI_TYPES.filter((t) => !t.isSpecial).map((t) => t.code);
const SPECIAL_CODES = NMTI_TYPES.filter((t) => t.isSpecial).map((t) => t.code);

/** 单次上滑计入一次所需的越界距离（px） */
const PULL_DISTANCE = 120;
/** 需要连续上滑的次数才触发彩蛋 */
const PULL_TIMES = 3;
/** 两次上滑之间的静默间隔：超过它才判定为「新的一次上滑」（ms） */
const GESTURE_GAP_MS = 400;
/** 超过该时间未继续上滑，则「连续」计数归零（ms） */
const CONSECUTIVE_IDLE_MS = 2500;
/** 彩蛋内向下滑退出所需的越界距离（px） */
const EXIT_DISTANCE = 90;
/** 进入 / 退出过渡时长（与 CSS keyframes 对应，用作兜底） */
const ENTER_MS = 460;
const LEAVE_MS = 240;
/** 逐个点亮动画的步进间隔（ms） */
const STEP_MS = 80;
/** 退出前保留动画收尾的时间（ms） */
const CLOSE_DELAY_MS = 400;

/** 半成品页的占位骨架数量 */
const SKELETON_COUNT = 6;

/** 「钥匙现形」时向外迸射的粒子方向（6 个轴对齐小方块） */
const SPARK_OFFSETS = [
  { tx: "-40px", ty: "-12px" },
  { tx: "36px", ty: "-18px" },
  { tx: "44px", ty: "14px" },
  { tx: "18px", ty: "36px" },
  { tx: "-32px", ty: "28px" },
  { tx: "-46px", ty: "2px" },
] as const;

/**
 * idle：常规型待解锁（钥匙正常显形）
 * dormant：常规型已集齐——钥匙「隐身」成黑色剪影、提示隐藏，点一次才现形
 * awakened：钥匙已现形，等待第二次点击才真正解锁特殊型
 * unlocking：点亮动画进行中；complete：当前没有可解锁目标
 */
type Phase = "idle" | "dormant" | "awakened" | "unlocking" | "complete";
/** closed → entering（页面被抽离）→ open → leaving（淡出）→ closed */
type View = "closed" | "entering" | "open" | "leaving";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** 顶部正中的钥匙图形（原创 SVG，无外部依赖） */
function KeyIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
    >
      <circle cx="22" cy="20" r="12" />
      <path d="M30 27 L50 47" />
      <path d="M44 41 L50 35" />
      <path d="M50 47 L56 41" />
    </svg>
  );
}

/** 一块渲染中断的骨架卡片 */
function SkeletonCard() {
  return (
    <div className="border-2 border-paper/20 bg-paper/5 p-4">
      <div className="h-8 w-8 border-2 border-paper/20 bg-paper/10" />
      <div className="mt-3 h-3 w-2/3 bg-paper/15" />
      <div className="mt-2 h-3 w-1/2 bg-paper/10" />
      <div className="mt-4 h-10 w-full bg-paper/10" />
    </div>
  );
}

/** 异常样式用的方块字形（渲染失败时常见的「豆腐块」观感） */
const BLOCK_GLYPHS = ["▮", "▯", "◼", "◻", "▤", "▥"];
/** 逐字变化的字号 / 基线偏移 / 旋转（按索引取模，保证每次渲染一致，不抖动） */
const GLITCH_SIZES = ["1em", "1.28em", "0.82em", "1.12em", "0.9em", "1.36em", "0.98em"];
const GLITCH_SHIFTS = [0, 2, -2, 1, -1, 3, -1.5];
const GLITCH_ROTATES = [0, -2, 1.5, 0, 2, -1, 1];

/**
 * 把一段文案渲染成「没渲染完整」的样子：字号不一、基线错位、个别字变成方块。
 * 用 role="img" + aria-label 承载干净文案，读屏与文案合规口径不受影响，
 * 也不会像 sr-only 那样让复制出来的文本重复一遍。
 */
function GlitchText({
  text,
  /** 每 N 个字符替换一个方块（0 表示只做字号/错位，不换字） */
  blockEvery = 0,
}: {
  text: string;
  blockEvery?: number;
}) {
  return (
    <span role="img" aria-label={text} className="inline-flex items-baseline">
      {Array.from(text).map((ch, i) => {
        if (ch === " ") {
          return <span key={i} className="inline-block w-[0.45em]" />;
        }
        const isBlock = blockEvery > 0 && (i + 1) % blockEvery === 0;
        return (
          <span
            key={i}
            className="inline-block"
            style={{
              fontSize: GLITCH_SIZES[i % GLITCH_SIZES.length],
              transform: `translateY(${GLITCH_SHIFTS[i % GLITCH_SHIFTS.length]}px) rotate(${GLITCH_ROTATES[i % GLITCH_ROTATES.length]}deg)`,
              opacity: isBlock ? 0.5 : 1,
            }}
          >
            {isBlock ? BLOCK_GLYPHS[i % BLOCK_GLYPHS.length] : ch}
          </span>
        );
      })}
    </span>
  );
}

/**
 * 图鉴页彩蛋：在页面顶部「连续上滑 3 次」（越界），正常页面像被抽离一样滑出，
 * 浮现一屏「施工中 / 没渲染完整」的页面，顶部正中有一把钥匙。
 * 点击钥匙分两次解锁——先 16 个常规型，再 2 个特殊型；解锁完成后遮罩淡出回到图鉴。
 * 全程客户端，不采集/上报任何数据。
 */
export function TypeDexEasterEgg({
  onUnlocked,
}: {
  /** 解锁动画结束后回调，把本次点亮的类型码交由图鉴页做一次性高亮 */
  onUnlocked?: (codes: string[]) => void;
}) {
  const hydrated = useResultStore((s) => s.hydrated);
  const unlocked = useResultStore((s) => s.unlocked);
  const unlockMany = useResultStore((s) => s.unlockMany);

  const [view, setView] = useState<View>("closed");
  const [phase, setPhase] = useState<Phase>("idle");
  const [litCount, setLitCount] = useState(0);
  const [tierTotal, setTierTotal] = useState(0);

  // 手势状态：pullRef 累积单次距离，pullsRef 记录连续上滑次数
  const pullRef = useRef(0);
  const pullsRef = useRef(0);
  const armedRef = useRef(true);
  const countResetTimerRef = useRef<number | null>(null);
  // 解锁动画状态
  const stepRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const keyRef = useRef<HTMLButtonElement | null>(null);
  // 退出后待一次性高亮的类型码（避免与 React 状态更新竞态）
  const pendingRef = useRef<string[]>([]);
  const leaveDoneRef = useRef(false);

  // 水合前一律视为未解锁，与图鉴页「默认全部隐藏」保持一致
  const unlockedSet = new Set(hydrated ? unlocked.map((c) => c.toUpperCase()) : []);
  const hasRegularMissing = REGULAR_CODES.some((c) => !unlockedSet.has(c));
  const hasSpecialMissing = SPECIAL_CODES.some((c) => !unlockedSet.has(c));
  /** 全图鉴已集齐：彩蛋功成身退，不再响应唤起手势 */
  const allUnlocked = !hasRegularMissing && !hasSpecialMissing;

  const clearGestureTimers = useCallback(() => {
    if (countResetTimerRef.current !== null) {
      window.clearTimeout(countResetTimerRef.current);
      countResetTimerRef.current = null;
    }
  }, []);

  const clearRunTimers = useCallback(() => {
    if (stepRef.current !== null) {
      window.clearInterval(stepRef.current);
      stepRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  /** 触发彩蛋：进入「页面被抽离」的过渡态 */
  const openEgg = useCallback(() => {
    clearGestureTimers();
    clearRunTimers();
    pullRef.current = 0;
    pullsRef.current = 0;
    armedRef.current = true;
    // 常规型已集齐则直接进入「钥匙隐身待唤醒」态
    setPhase(hasRegularMissing ? "idle" : hasSpecialMissing ? "dormant" : "complete");
    setLitCount(0);
    setView("entering");
  }, [clearGestureTimers, clearRunTimers, hasRegularMissing, hasSpecialMissing]);

  /** 退出彩蛋：先淡出遮罩，结束后再回图鉴（并交回本次点亮的高亮） */
  const startLeave = useCallback(
    (target: string[] = []) => {
      clearRunTimers();
      pendingRef.current = target;
      leaveDoneRef.current = false;
      setView("leaving");
    },
    [clearRunTimers],
  );

  const finishLeave = useCallback(() => {
    if (leaveDoneRef.current) return;
    leaveDoneRef.current = true;
    setView("closed");
    setPhase("idle");
    setLitCount(0);
    const target = pendingRef.current;
    pendingRef.current = [];
    if (target.length > 0) onUnlocked?.(target);
  }, [onUnlocked]);

  const handleUnlock = useCallback(() => {
    if (phase === "unlocking") return;

    // 常规型已集齐：第一次点击只是「唤醒」钥匙现形（含粒子光效），不写盘
    if (phase === "dormant") {
      setPhase("awakened");
      return;
    }

    const target = hasRegularMissing
      ? REGULAR_CODES
      : hasSpecialMissing
        ? SPECIAL_CODES
        : [];
    if (target.length === 0) {
      setPhase("complete");
      return;
    }

    unlockMany(target);
    setTierTotal(target.length);
    setLitCount(0);
    setPhase("unlocking");

    const finish = () => startLeave(target);

    if (prefersReducedMotion()) {
      setLitCount(target.length);
      closeTimerRef.current = window.setTimeout(finish, CLOSE_DELAY_MS);
      return;
    }

    let lit = 0;
    stepRef.current = window.setInterval(() => {
      lit += 1;
      setLitCount(lit);
      if (lit >= target.length && stepRef.current !== null) {
        window.clearInterval(stepRef.current);
        stepRef.current = null;
        closeTimerRef.current = window.setTimeout(finish, CLOSE_DELAY_MS);
      }
    }, STEP_MS);
  }, [phase, hasRegularMissing, hasSpecialMissing, unlockMany, startLeave]);

  // 挂载期间抑制原生下拉刷新，把「继续向上滑」让给彩蛋（仅 /types 生效）
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("nmti-dex-scroll");
    return () => root.classList.remove("nmti-dex-scroll");
  }, []);

  // 顶部越界手势：连续上滑 PULL_TIMES 次触发（移动端下拉越界 + 桌面滚轮/触控板向上越界）
  useEffect(() => {
    // 全图鉴已集齐后彩蛋不再响应，避免进入一屏无事可做的遮罩
    if (view !== "closed" || allUnlocked) return;

    // 上一次上滑事件的时间：事件间隔超过 GESTURE_GAP_MS 才判定为「新的一次上滑」。
    // 用「空闲后惰性重新武装」而不是定时器重新武装，避免一口气长滑在计时器到期后
    // 被第二次计数（此前下拉两次就触发的原因）。
    let lastGestureAt = 0;

    const scheduleCountReset = () => {
      if (countResetTimerRef.current !== null) {
        window.clearTimeout(countResetTimerRef.current);
      }
      countResetTimerRef.current = window.setTimeout(() => {
        countResetTimerRef.current = null;
        pullsRef.current = 0;
      }, CONSECUTIVE_IDLE_MS);
    };

    const bump = (distance: number) => {
      if (!armedRef.current) return;
      pullRef.current += distance;
      if (pullRef.current < PULL_DISTANCE) return;
      // 本次上滑达标：计一次并锁住，直到手势真正结束（出现静默间隔）
      armedRef.current = false;
      pullRef.current = 0;
      pullsRef.current += 1;
      if (pullsRef.current >= PULL_TIMES) {
        openEgg();
      } else {
        scheduleCountReset();
      }
    };

    /** 距上次上滑事件已有足够静默间隔时，视为新的一次上滑，重新允许计数 */
    const beginGestureIfIdle = () => {
      const now = Date.now();
      if (now - lastGestureAt > GESTURE_GAP_MS) {
        armedRef.current = true;
        pullRef.current = 0;
      }
      lastGestureAt = now;
    };

    const onWheel = (e: WheelEvent) => {
      // 不在顶部、或向下滚：视为手势边界，重置累计
      if (window.scrollY > 0 || e.deltaY >= 0) {
        lastGestureAt = 0;
        armedRef.current = true;
        pullRef.current = 0;
        return;
      }
      beginGestureIfIdle();
      bump(-e.deltaY);
    };

    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0]?.clientY ?? 0;
      lastGestureAt = 0;
      armedRef.current = true;
      pullRef.current = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      // 必须在页面顶部；iOS 橡皮筋下 scrollY 可能为负，故用 <= 0 判定
      if (window.scrollY > 0) {
        pullRef.current = 0;
        return;
      }
      const y = e.touches[0]?.clientY ?? 0;
      const delta = y - startY;
      startY = y;
      if (delta <= 0) return;
      bump(delta);
    };
    // 一次触摸手势 = 一次上滑，抬手即结束本次手势
    const onTouchEnd = () => {
      lastGestureAt = 0;
      armedRef.current = true;
      pullRef.current = 0;
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      clearGestureTimers();
    };
  }, [view, allUnlocked, openEgg, clearGestureTimers]);

  // 彩蛋内上滑退出（桌面向下滚轮 / 移动端手指自下往上滑），越界达 EXIT_DISTANCE 即走淡出流程。
  // 与桌面语义一致：桌面「向下滚轮」= 内容上移，移动端等价手势即手指上滑（clientY 减小）。
  useEffect(() => {
    if (view !== "open") return;

    let exitAccum = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY <= 0) {
        exitAccum = 0;
        return;
      }
      exitAccum += e.deltaY;
      if (exitAccum >= EXIT_DISTANCE) startLeave();
    };

    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastY = e.touches[0]?.clientY ?? 0;
      exitAccum = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0;
      const delta = y - lastY;
      lastY = y;
      // 手指自上而下（delta >= 0）不是退出方向，重置累计
      if (delta >= 0) {
        exitAccum = 0;
        return;
      }
      exitAccum += -delta;
      if (exitAccum >= EXIT_DISTANCE) startLeave();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [view, startLeave]);

  // 过渡兜底：动画事件未被触发时也能推进状态
  useEffect(() => {
    if (view === "entering") {
      const timer = window.setTimeout(
        () => setView((v) => (v === "entering" ? "open" : v)),
        ENTER_MS + 200,
      );
      return () => window.clearTimeout(timer);
    }
    if (view === "leaving") {
      const timer = window.setTimeout(finishLeave, LEAVE_MS + 200);
      return () => window.clearTimeout(timer);
    }
    return;
  }, [view, finishLeave]);

  // 打开后锁滚动
  useEffect(() => {
    if (view === "closed") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [view]);

  // 进入时把焦点移入遮罩（键盘/读屏可达），Esc 可关闭
  useEffect(() => {
    if (view === "entering") keyRef.current?.focus();
  }, [view]);

  useEffect(() => {
    if (view !== "entering" && view !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "unlocking") startLeave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, phase, startLeave]);

  // 卸载时清理所有计时器
  useEffect(
    () => () => {
      clearGestureTimers();
      clearRunTimers();
    },
    [clearGestureTimers, clearRunTimers],
  );

  if (view === "closed") return null;

  const panelMotion =
    view === "entering"
      ? "nmti-dex-enter"
      : view === "leaving"
        ? "nmti-dex-leave"
        : "nmti-dex-glitch";

  const hint =
    phase === "unlocking"
      ? `点亮中 ${litCount} / ${tierTotal}`
      : phase === "complete"
        ? "图鉴已经全部点亮"
        : phase === "dormant"
          ? null
          : "这里好像有把钥匙";

  const onPanelAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.animationName === "nmti-dex-enter") {
      setView((v) => (v === "entering" ? "open" : v));
    } else if (e.animationName === "nmti-dex-leave") {
      finishLeave();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="彩蛋：页面施工中"
      onAnimationEnd={onPanelAnimationEnd}
      className={`${panelMotion} nmti-dex-panel fixed inset-0 z-50 flex flex-col bg-ink text-paper`}
    >
      <div className="nmti-dex-hazard h-3 w-full shrink-0" aria-hidden />

      {/* 内容区：在剩余高度内布局，超出部分直接裁切，保留「没渲染完」的残缺观感 */}
      <div className="flex min-h-0 flex-1 flex-col items-center overflow-hidden">
        <p className="mt-6 shrink-0 font-mono text-xs text-paper/50">
          <GlitchText text="页面施工中 · 尚未渲染完成" blockEvery={6} />
        </p>

        <button
          ref={keyRef}
          type="button"
          onClick={handleUnlock}
          aria-label="拾取钥匙"
          disabled={phase === "unlocking"}
          className={`relative mt-3 shrink-0 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warn focus-visible:ring-offset-2 focus-visible:ring-offset-ink active:scale-95 disabled:cursor-not-allowed ${
            phase === "awakened" ? "nmti-unlock-pop" : ""
          }`}
        >
          {/* 常规型已集齐时钥匙「隐身」为黑色剪影（外发光保留），点击一次才重新现形 */}
          <KeyIcon
            className={`h-16 w-16 drop-shadow-[0_0_12px_rgba(245,230,10,0.5)] ${
              phase === "dormant" ? "text-black" : "text-warn"
            }`}
          />
          {phase === "awakened" &&
            !prefersReducedMotion() &&
            SPARK_OFFSETS.map((offset, i) => (
              <span
                key={i}
                aria-hidden
                className="nmti-key-spark"
                style={
                  {
                    "--tx": offset.tx,
                    "--ty": offset.ty,
                    animationDelay: `${i * 30}ms`,
                  } as CSSProperties
                }
              />
            ))}
        </button>

        <p className="mt-3 shrink-0 font-mono text-xs text-paper/60" aria-live="polite">
          {hint === null
            ? null
            : phase === "unlocking" || phase === "complete"
              ? hint
              : <GlitchText text={hint} />}
        </p>

        <div className="mt-8 grid w-full max-w-3xl shrink-0 grid-cols-2 gap-4 px-6 sm:grid-cols-3">
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>

        <div className="mt-6 w-full max-w-3xl shrink-0 px-6 pb-4">
          <div className="nmti-dex-tear h-4 w-full" aria-hidden />
          <p className="mt-2 text-center font-mono text-[11px] text-paper/40">
            <GlitchText text="░▒▓ 内容在此处中断 ▓▒░" />
          </p>
        </div>
      </div>

      {/* 底部固定操作栏：任何屏幕尺寸下退出入口都可见 */}
      <div className="flex shrink-0 flex-col items-center border-t border-paper/15 px-6 pb-6 pt-4">
        <button
          type="button"
          onClick={() => startLeave()}
          disabled={phase === "unlocking"}
          className="border-2 border-paper/40 px-4 py-2 font-mono text-xs text-paper/70 hover:bg-paper/10 disabled:cursor-not-allowed"
        >
          关闭
        </button>
        {/* 退出提示按指点设备切换方向：触屏为手指上滑，鼠标为滚轮下滑 */}
        <p className="mt-2 font-mono text-[11px] text-paper/35">
          <span className="nmti-dex-hint-touch">上滑也能退出</span>
          <span className="nmti-dex-hint-mouse">下滑也能退出</span>
        </p>
      </div>
    </div>
  );
}
