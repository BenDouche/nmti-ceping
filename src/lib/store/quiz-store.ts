"use client";

import { create } from "zustand";
import { STORAGE_KEYS } from "@/lib/constants";
import { buildQuestionOrder } from "@/lib/quiz/shuffle";
import { newSeed } from "@/lib/seed-rng";
import {
  STORE_VERSIONS,
  readSession,
  removeSession,
  writeSession,
} from "@/lib/storage/localStore";
import type { Answers } from "@/lib/quiz/types";

export type QuizSnapshot = {
  answers: Answers;
  order: string[];
  seed: number;
  cursor: number;
  startedAt: number;
};

type QuizStore = QuizSnapshot & {
  hydrated: boolean;
  start: (seed?: number) => void;
  hydrate: () => void;
  /** 作答并推进到下一题（原子写入，避免两次 persist） */
  answerAndAdvance: (id: string, value: number | string, nextCursor: number) => void;
  goTo: (cursor: number) => void;
  reset: () => void;
};

const EMPTY: QuizSnapshot = {
  answers: {},
  order: [],
  seed: 0,
  cursor: 0,
  startedAt: 0,
};

function snapshotOf(state: QuizStore, patch: Partial<QuizSnapshot>): QuizSnapshot {
  return {
    answers: patch.answers ?? state.answers,
    order: patch.order ?? state.order,
    seed: patch.seed ?? state.seed,
    cursor: patch.cursor ?? state.cursor,
    startedAt: patch.startedAt ?? state.startedAt,
  };
}

function persist(snapshot: QuizSnapshot) {
  writeSession(STORAGE_KEYS.quiz, STORE_VERSIONS.quiz, snapshot);
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  ...EMPTY,
  hydrated: false,

  start: (seed) => {
    const s = seed ?? newSeed();
    const snapshot: QuizSnapshot = {
      answers: {},
      order: buildQuestionOrder(s),
      seed: s,
      cursor: 0,
      startedAt: Date.now(),
    };
    set({ ...snapshot, hydrated: true });
    persist(snapshot);
  },

  hydrate: () => {
    const saved = readSession<QuizSnapshot>(STORAGE_KEYS.quiz, STORE_VERSIONS.quiz);
    if (saved && Array.isArray(saved.order) && saved.order.length > 0) {
      set({ ...saved, hydrated: true });
    } else {
      set({ hydrated: true });
    }
  },

  answerAndAdvance: (id, value, nextCursor) => {
    const state = get();
    const snapshot = snapshotOf(state, {
      answers: { ...state.answers, [id]: value },
      cursor: Math.max(0, nextCursor),
    });
    set({ answers: snapshot.answers, cursor: snapshot.cursor });
    persist(snapshot);
  },

  goTo: (cursor) => {
    const snapshot = snapshotOf(get(), { cursor: Math.max(0, cursor) });
    set({ cursor: snapshot.cursor });
    persist(snapshot);
  },

  reset: () => {
    removeSession(STORAGE_KEYS.quiz);
    set({ ...EMPTY, hydrated: true });
  },
}));