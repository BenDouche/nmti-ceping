"use client";

import { create } from "zustand";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  STORE_VERSIONS,
  readStore,
  removeStore,
  writeStore,
} from "@/lib/storage/localStore";
import { mergeMembers } from "@/lib/team/report";
import type { NmtiMember } from "@/lib/share/nmti-code";

export type TeamStoreData = {
  members: NmtiMember[];
};

type TeamStore = TeamStoreData & {
  hydrated: boolean;
  hydrate: () => void;
  addMembers: (incoming: NmtiMember[]) => void;
  removeMember: (fingerprint: string) => void;
  clear: () => void;
};

const EMPTY: TeamStoreData = { members: [] };

function persist(data: TeamStoreData) {
  writeStore(STORAGE_KEYS.team, STORE_VERSIONS.team, data);
}

export const useTeamStore = create<TeamStore>((set, get) => ({
  ...EMPTY,
  hydrated: false,

  hydrate: () => {
    const saved = readStore<TeamStoreData>(STORAGE_KEYS.team, STORE_VERSIONS.team);
    if (saved && Array.isArray(saved.members)) {
      set({ members: saved.members, hydrated: true });
    } else {
      set({ hydrated: true });
    }
  },

  addMembers: (incoming) => {
    const members = mergeMembers([...get().members, ...incoming]);
    persist({ members });
    set({ members });
  },

  removeMember: (fingerprint) => {
    const members = get().members.filter((m) => m.fingerprint !== fingerprint);
    persist({ members });
    set({ members });
  },

  clear: () => {
    removeStore(STORAGE_KEYS.team);
    set({ ...EMPTY });
  },
}));