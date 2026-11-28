import { describe, expect, it } from "vitest";
import { DIMENSION_IDS } from "@/data/dimensions";
import { encodePayload, decodePayload, checksumOf } from "./codec";
import {
  codeToMember,
  dequantizeScore,
  quantizeScore,
  resultToCode,
  resultToMember,
} from "./nmti-code";
import { extractCodesFromInput, parseTeamHash, teamJoinUrl } from "./url";
import type { NmtiResult } from "@/lib/quiz/result";
import type { DimensionScores } from "@/lib/quiz/types";

function makeScores(fill: (id: string, i: number) => number): DimensionScores {
  const scores = {} as DimensionScores;
  DIMENSION_IDS.forEach((id, i) => {
    scores[id] = fill(id, i);
  });
  return scores;
}

function makeResult(): NmtiResult {
  const dimScores = makeScores((_id, i) => 1 + (i % 5));
  return {
    code: "GHDP",
    alias: "BOSS",
    nickname: "卷王指挥官",
    snapshot: "snapshot",
    accent: "#E4002B",
    role: "pusher",
    isFallback: false,
    isHidden: false,
    confidence: 0.8,
    consistency: 0.2,
    dimScores,
    axisScores: { drive: 4.2, emotion: 3.1, collab: 4.4, exec: 3.9 },
    axisSwing: { drive: false, emotion: false, collab: false, exec: false },
    tags: [
      { id: "cattle", label: "牛马", bucket: "identity" },
      { id: "unconventional", label: "邪修", bucket: "abstract" },
    ],
    manual: [],
    compatibility: [],
    completedAt: 1_700_000_000_000,
  };
}

describe("codec", () => {
  it("encodes and decodes a payload round trip", () => {
    const payload = {
      v: 1 as const,
      c: "GHDP",
      s: DIMENSION_IDS.map(() => 7),
      g: ["cattle"],
      n: "卷王",
      t: 12345678,
    };
    const code = encodePayload(payload);
    const decoded = decodePayload(code);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) expect(decoded.payload).toEqual(payload);
  });

  it("never throws on garbage input", () => {
    for (const bad of ["", "!!!!", "not-a-real-code", "aaaaaaaaaaaaaaaa"]) {
      const decoded = decodePayload(bad);
      expect(decoded.ok).toBe(false);
    }
  });

  it("appends a 2-char check digit and rejects a tampered body", () => {
    const payload = {
      v: 1 as const,
      c: "GHDP",
      s: DIMENSION_IDS.map(() => 7),
      g: ["cattle"],
      t: 12345678,
    };
    const code = encodePayload(payload);
    const sep = code.lastIndexOf(".");
    expect(sep).toBeGreaterThan(0);
    expect(code.slice(sep + 1)).toBe(checksumOf(code.slice(0, sep)));

    // 改正文首字符、保留原校验位 → 必须被拦下
    const flipped = code[0] === "A" ? "B" : "A";
    expect(decodePayload(`${flipped}${code.slice(1)}`).ok).toBe(false);
  });

  it("rejects a code whose check digit was stripped", () => {
    const payload = {
      v: 1 as const,
      c: "GHDP",
      s: DIMENSION_IDS.map(() => 7),
      g: ["cattle"],
      t: 12345678,
    };
    const body = encodePayload(payload).split(".")[0];
    expect(decodePayload(body).ok).toBe(false);
  });
});

describe("quantize", () => {
  it("keeps 1–5 scores within tolerance after round trip", () => {
    for (const v of [1, 1.5, 2.2, 3, 4.7, 5]) {
      expect(Math.abs(dequantizeScore(quantizeScore(v)) - v)).toBeLessThan(0.15);
    }
    expect(quantizeScore(1)).toBe(0);
    expect(quantizeScore(5)).toBe(15);
  });
});

describe("nmti code", () => {
  it("round trips a result into a member", () => {
    const result = makeResult();
    const code = resultToCode(result);
    const decoded = codeToMember(code);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.member.code).toBe("GHDP");
      expect(decoded.member.nickname).toBe("卷王指挥官");
      expect(decoded.member.tagLabels).toEqual(["牛马", "邪修"]);
      expect(decoded.member.role).toBe("pusher");
      expect(Math.abs(decoded.member.dimScores.grind - result.dimScores.grind)).toBeLessThan(
        0.2,
      );
    }
  });

  it("resultToMember matches codeToMember", () => {
    const result = makeResult();
    const a = resultToMember(result);
    const b = codeToMember(resultToCode(result));
    expect(a?.fingerprint).toBe(b.ok ? b.member.fingerprint : "x");
  });
});

describe("url helpers", () => {
  it("parses a team hash", () => {
    expect(parseTeamHash("#m=a~b~c")).toEqual(["a", "b", "c"]);
    expect(parseTeamHash("#nope")).toEqual([]);
  });

  it("extracts codes from a plain code, a replay link and a team link", () => {
    expect(extractCodesFromInput("ABC123")).toEqual(["ABC123"]);
    expect(extractCodesFromInput("http://x/r#ABC123")).toEqual(["ABC123"]);
    expect(extractCodesFromInput("http://x/team/join#m=A~B")).toEqual(["A", "B"]);
  });

  it("builds a join url", () => {
    expect(teamJoinUrl(["a", "b"], "http://x")).toBe("http://x/team/join#m=a~b");
  });
});