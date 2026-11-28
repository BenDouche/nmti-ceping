import { describe, expect, it } from "vitest";
import { DIMENSION_IDS } from "@/data/dimensions";
import { encodePayload } from "@/lib/share/codec";
import { codeToMember, type NmtiMember } from "@/lib/share/nmti-code";
import { buildTeamReport, mergeMembers, TEAM_MEMBER_LIMIT } from "./report";

function member(code: string, s: number, t: number, n: string): NmtiMember {
  const payload = {
    v: 1 as const,
    c: code,
    s: DIMENSION_IDS.map(() => s),
    g: ["cattle"],
    n,
    t,
  };
  const decoded = codeToMember(encodePayload(payload));
  if (!decoded.ok) throw new Error(`bad fixture: ${code}`);
  return decoded.member;
}

describe("mergeMembers", () => {
  it("dedupes by code+n+t fingerprint", () => {
    const a = member("GHDP", 10, 100, "甲");
    const dup = member("GHDP", 10, 100, "甲");
    expect(mergeMembers([a, dup]).length).toBe(1);
  });

  it("caps the roster at the limit", () => {
    const many = Array.from({ length: 20 }, (_, i) =>
      member("GHDP", 10, 1000 + i, `人${i}`),
    );
    expect(mergeMembers(many).length).toBe(TEAM_MEMBER_LIMIT);
  });
});

describe("buildTeamReport", () => {
  const members = [
    member("GHDP", 14, 100, "甲"),
    member("CLSF", 2, 101, "乙"),
    member("CHSP", 8, 102, "丙"),
  ];
  const report = buildTeamReport(members);

  it("produces all dimension rows and role rows", () => {
    expect(report.dimStats).toHaveLength(15);
    expect(report.roleStats).toHaveLength(6);
    expect(report.dimStats.map((d) => d.id)).toEqual(DIMENSION_IDS);
  });

  it("computes three best and three friction pairs for three members", () => {
    expect(report.bestPairs).toHaveLength(3);
    expect(report.frictionPairs).toHaveLength(3);
    expect(report.bestPairs[0].score).toBeGreaterThanOrEqual(report.bestPairs[2].score);
    expect(report.frictionPairs[0].score).toBeLessThanOrEqual(report.frictionPairs[2].score);
  });

  it("generates a slogan from the most common tag", () => {
    expect(report.topTags[0]).toBe("cattle");
    expect(report.slogan).toContain("牛马");
  });

  it("flags an extreme dimension when all members are at the pole", () => {
    const allHigh = [member("GHDP", 15, 1, "甲"), member("GHDF", 15, 2, "乙")];
    const solo = buildTeamReport(allHigh);
    const grind = solo.dimStats.find((d) => d.id === "grind");
    expect(grind?.extreme).toBe(true);
    expect(grind?.high).toBe(true);
  });

  it("produces team manual sections", () => {
    expect(report.sections.length).toBeGreaterThanOrEqual(6);
    expect(report.sections.map((s) => s.id)).toContain("team-meeting");
  });
});