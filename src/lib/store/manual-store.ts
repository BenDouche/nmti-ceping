"use client";

import { create } from "zustand";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  STORE_VERSIONS,
  readSession,
  removeSession,
  writeSession,
} from "@/lib/storage/localStore";
import type { ManualDraft } from "@/lib/quiz/manual-edit";

type ManualStore = {
  draft: ManualDraft | null;
  hydrated: boolean;
  hydrate: () => void;
  save: (draft: ManualDraft) => void;
  reset: () => void;
};

export const useManualStore = create<ManualStore>((set) => ({
  draft: null,
  hydrated: false,

  hydrate: () => {
    // 说明书草稿只存活当前标签页（sessionStorage）：关掉即清，
    // 从而把 localStorage 的持久键收敛为 quiz/result/team 三个。
    const saved = readSession<ManualDraft>(
      STORAGE_KEYS.manual,
      STORE_VERSIONS.manual,
    );
    set({ draft: saved, hydrated: true });
  },

  save: (draft) => {
    writeSession(STORAGE_KEYS.manual, STORE_VERSIONS.manual, draft);
    set({ draft });
  },

  reset: () => {
    removeSession(STORAGE_KEYS.manual);
    set({ draft: null });
  },
}));