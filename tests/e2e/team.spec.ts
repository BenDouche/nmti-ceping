import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import LZString from "lz-string";

/** 从 PNG 的 IHDR 块读出宽高（byte 16..23，大端） */
function pngSize(buf: Buffer) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** 复刻 /lib/share/codec 的校验位算法（与实现独立对照，避免共用同一份逻辑） */
function checksumOf(body: string): string {
  let sum = 0;
  for (let i = 0; i < body.length; i += 1) {
    sum = (sum + body.charCodeAt(i) * (i + 1)) % 1296;
  }
  return sum.toString(36).padStart(2, "0");
}

/** 用与 /lib/share/codec 相同的契约在 Node 侧造一个 NMTI 码做测试夹具 */
function makeCode(c: string, s: number, t: number, n: string): string {
  const payload = { v: 1, c, s: Array.from({ length: 15 }, () => s), g: ["cattle"], n, t };
  const body = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
  return `${body}.${checksumOf(body)}`;
}

const GHDP = makeCode("GHDP", 14, 1_000_001, "甲");
const CLSF = makeCode("CLSF", 2, 1_000_002, "乙");
const CHSP = makeCode("CHSP", 8, 1_000_003, "丙");
const ALL_CODES = [GHDP, CLSF, CHSP];

test("粘贴三个码 → 三人团队 + 角色分布 + 热力图，且 payload 不进入请求 URL", async ({
  page,
}) => {
  const jsErrors: string[] = [];
  const requestUrls: string[] = [];
  page.on("pageerror", (err) => jsErrors.push(String(err)));
  page.on("request", (req) => requestUrls.push(req.url()));

  await page.goto("/team");
  await expect(page.getByRole("heading", { name: "团队说明书" })).toBeVisible();

  await page.locator("textarea").fill(ALL_CODES.join("\n"));
  await page.getByRole("button", { name: "解析并加入" }).click();

  await expect(page.getByRole("heading", { name: "3 人小队" })).toBeVisible();
  await expect(page.getByText("谁在队伍里扮演什么")).toBeVisible();
  await expect(page.getByRole("heading", { name: "最佳拍档 Top3" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "高摩擦预警 Top3" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "15 维 × 成员" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How to work with us" })).toBeVisible();

  // 三条码都识别成功
  await expect(page.getByText("✓ 已识别")).toHaveCount(3);

  // 核心隐私承诺：payload（码）绝不出现在任何请求 URL 里
  for (const url of requestUrls) {
    for (const code of ALL_CODES) {
      expect(url.includes(code)).toBe(false);
    }
  }

  // 团队海报导出：1080×1440 @2x → 2160×2880
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 60_000 }),
    page.getByRole("button", { name: "下载团队海报" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("NMTI-TEAM-3人.png");
  expect(pngSize(readFileSync((await download.path())!))).toEqual({
    width: 2160,
    height: 2880,
  });

  await page.screenshot({ path: "tests/e2e/__screenshots__/team.png", fullPage: true });
  expect(jsErrors).toEqual([]);
});

test("一个坏码只让那一行报错，其余成员正常合并", async ({ page }) => {
  await page.goto("/team");
  await page.locator("textarea").fill([GHDP, "NOT-A-VALID-CODE-XX", CLSF].join("\n"));
  await page.getByRole("button", { name: "解析并加入" }).click();

  await expect(page.getByText("✕ 失败")).toBeVisible();
  await expect(page.getByText("✓ 已识别")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "2 人小队" })).toBeVisible();
});

test("/r 回放：hash 里的 payload 渲染一致且不进服务端", async ({ page }) => {
  const requestUrls: string[] = [];
  page.on("request", (req) => requestUrls.push(req.url()));

  await page.goto(`/r#${GHDP}`);
  await expect(page.getByRole("heading", { name: "卷王指挥官" })).toBeVisible();
  await expect(page.getByText("15 维画像")).toBeVisible();

  for (const url of requestUrls) {
    expect(url.includes(GHDP)).toBe(false);
  }
});

test("/r 回放：坏码显示友好错误而非白屏", async ({ page }) => {
  await page.goto("/r#this-is-not-a-valid-code");
  await expect(page.getByRole("heading", { name: "这个码过期或损坏了" })).toBeVisible();
});

test("/r 回放：校验位对不上的码同样给出友好错误", async ({ page }) => {
  // 改掉正文首字符、保留原校验位 → 校验位必然对不上
  const tampered = `${GHDP[0] === "A" ? "B" : "A"}${GHDP.slice(1)}`;
  await page.goto(`/r#${tampered}`);
  await expect(page.getByRole("heading", { name: "这个码过期或损坏了" })).toBeVisible();
});

test("/team/join：链接入队路径等价", async ({ page }) => {
  await page.goto(`/team/join#m=${GHDP}~${CLSF}`);
  await expect(page.getByRole("heading", { name: /有人邀请你加入 2 人的队伍/ })).toBeVisible();
  await page.getByRole("button", { name: /把这 2 人加进我的团队/ }).click();
  await page.waitForURL("**/team", { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "2 人小队" })).toBeVisible();
});

test("结果页展示 NMTI 码并可复制", async ({ page }) => {
  // 走一次完整答题，拿到 result（写入 localStorage）
  await page.goto("/quiz");
  await page.getByRole("button", { name: "我准备好了，开始" }).click();
  const PICKS = ["这就是我本人", "挺像的"];
  for (let i = 0; i < 45; i += 1) {
    if (page.url().includes("/result")) break;
    const likert = page.getByRole("button", { name: PICKS[i % PICKS.length] });
    if (await likert.isVisible().catch(() => false)) {
      await likert.click();
    } else {
      await page.locator(".nmti-card button[type=button]").first().click();
    }
    await page.waitForTimeout(320);
  }
  await page.waitForURL("**/result", { timeout: 30_000 });

  await expect(page.getByText("我的 NMTI 码")).toBeVisible();
  const codeEl = page.getByLabel("NMTI 码");
  await expect(codeEl).toBeVisible();
  const text = (await codeEl.textContent())?.trim() ?? "";
  expect(text.length).toBeGreaterThan(20);

  // 本地化承诺（清单 #2）：localStorage 只允许 quiz/result/team 三键，
  // 说明书草稿 nmti:manual:v1 必须待在 sessionStorage 里。
  const lsKeys = await page.evaluate(() => Object.keys(window.localStorage));
  expect(lsKeys.filter((k) => k === "nmti:manual:v1")).toEqual([]);
  for (const k of lsKeys) expect(k).toMatch(/^nmti:(quiz|result|team):v1$/);
});