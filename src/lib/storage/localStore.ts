export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

type Envelope<T> = { v: number; data: T };

/**
 * 读取带版本的本地存储。版本不匹配时交给 migrate，
 * migrate 返回 null 则视为无有效数据（不抛错、不白屏）。
 */
export function readStore<T>(
  key: string,
  version: number,
  migrate?: (raw: unknown) => T | null,
): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Envelope<unknown>;
    if (parsed && parsed.v === version) return parsed.data as T;
    if (migrate) return migrate(parsed?.data ?? parsed);
    return null;
  } catch {
    return null;
  }
}

export function readSession<T>(
  key: string,
  version: number,
  migrate?: (raw: unknown) => T | null,
): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Envelope<unknown>;
    if (parsed && parsed.v === version) return parsed.data as T;
    if (migrate) return migrate(parsed?.data ?? parsed);
    return null;
  } catch {
    return null;
  }
}

function write(
  storage: Storage,
  key: string,
  version: number,
  data: unknown,
): void {
  try {
    storage.setItem(key, JSON.stringify({ v: version, data } satisfies Envelope<unknown>));
  } catch {
    /* 存储不可用（隐私模式/超额）时静默降级 */
  }
}

export function writeStore(key: string, version: number, data: unknown): void {
  if (!isBrowser()) return;
  write(window.localStorage, key, version, data);
}

export function writeSession(key: string, version: number, data: unknown): void {
  if (!isBrowser()) return;
  write(window.sessionStorage, key, version, data);
}

export function removeStore(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export function removeSession(key: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export const STORE_VERSIONS = {
  quiz: 1,
  result: 1,
  team: 1,
  manual: 1,
} as const;