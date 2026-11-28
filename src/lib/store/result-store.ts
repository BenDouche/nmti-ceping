"use client";

import { create } from "zustand";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  STORE_VERSIONS,
  readStore,
  removeStore,
  writeStore,
} from "@/lib/storage/localStore";
import { mergeUnlocked, mergeUnlockedMany } from "@/lib/dex";
import type { NmtiResult } from "@/lib/quiz/result";

export const RESULT_HISTORY_LIMIT = 5;

export type ResultStoreData = {
  current: NmtiResult | null;
  history: NmtiResult[];
  /** 已解锁的人格图鉴类型码（按解锁顺序去重） */
  unlocked: string[];
};

type ResultStore = ResultStoreData & {
  hydrated: boolean;
  hydrate: () => void;
  save: (result: NmtiResult) => void;
  /** 解锁一个图鉴（打开他人分享链接时调用） */
  unlock: (code: string) => void;
  /** 批量解锁图鉴（图鉴页彩蛋钥匙调用）：一次合并、一次写盘 */
  unlockMany: (codes: string[]) => void;
  clear: () => void;
};

const EMPTY: ResultStoreData = { current: null, history: [], unlocked: [] };

export const useResultStore = create<ResultStore>((set, get) => ({
  ...EMPTY,
  hydrated: false,

  hydrate: () => {
    const saved = readStore<ResultStoreData>(
      STORAGE_KEYS.result,
      STORE_VERSIONS.result,
    );
    if (saved) {
      // 解锁记录与结果分开处理：即使没有 current，也要恢复已解锁的图鉴
      set({
        current: saved.current ?? null,
        history: saved.history ?? [],
        unlocked: saved.unlocked ?? [],
        hydrated: true,
      });
    } else {
      set({ hydrated: true });
    }
  },

  save: (result) => {
    const history = [
      result,
      ...get().history.filter((h) => h.completedAt !== result.completedAt),
    ].slice(0, RESULT_HISTORY_LIMIT);
    const unlocked = mergeUnlocked(get().unlocked, result.code);
    const data: ResultStoreData = { current: result, history, unlocked };
    writeStore(STORAGE_KEYS.result, STORE_VERSIONS.result, data);
    set(data);
  },

  unlock: (code) => {
    const state = get();
    const unlocked = mergeUnlocked(state.unlocked, code);
    // 无变化时不写盘，避免无意义 IO 与订阅更新
    if (unlocked === state.unlocked) return;
    const data: ResultStoreData = {
      current: state.current,
      history: state.history,
      unlocked,
    };
    writeStore(STORAGE_KEYS.result, STORE_VERSIONS.result, data);
    set({ unlocked });
  },

  unlockMany: (codes) => {
    const state = get();
    const unlocked = mergeUnlockedMany(state.unlocked, codes);
    // 无变化时不写盘，避免无意义 IO 与订阅更新
    if (unlocked === state.unlocked) return;
    const data: ResultStoreData = {
      current: state.current,
      history: state.history,
      unlocked,
    };
    writeStore(STORAGE_KEYS.result, STORE_VERSIONS.result, data);
    set({ unlocked });
  },

  clear: () => {
    removeStore(STORAGE_KEYS.result);
    set({ ...EMPTY });
  },
}));