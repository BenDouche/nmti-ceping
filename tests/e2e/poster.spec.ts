import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

/** 从 PNG 的 IHDR 块读出宽高（byte 16..23，大端） */
function pngSize(buf: Buffer) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test("答题 → 结果页 → 海报导出（含像素尺寸与文件名）", async ({ page }) => {
  const jsErrors: string[] = [];
  const badResponses: string[] = [];
  page.on("pageerror", (err) => jsErrors.push(String(err)));
  page.on("response", (res) => {
    if (res.status() < 400) return;
    const url = res.url();
    // /team 尚未实现（M7 交付）、/favicon.ico 未提供 —— 与 M6 无关
    if (url.includes("/team") || url.endsWith("/favicon.ico")) return;
    badResponses.push(`${res.status()} ${url}`);
  });

  await page.goto("/quiz");
  await page.getByRole("button", { name: "我准备好了，开始" }).click();

  // 30 道 Likert 在「这就是我本人 / 挺像的」之间交替：
  // 单一选项占比 <70%，避免触发「快速糊弄」兜底型 HUHU。
  // 末尾 1–2 道彩蛋题（choice）没有该按钮，改点第一个选项（Q31-A，非 NUMA 彩蛋）。
  const PICKS = ["这就是我本人", "挺像的"];
  for (let i = 0; i < 45; i += 1) {
    if (page.url().includes("/result")) break;
    const likert = page.getByRole("button", { name: PICKS[i % PICKS.length] });
    if (await likert.isVisible().catch(() => false)) {
      await likert.click();
    } else {
      await page.locator(".nmti-card button[type=button]").first().click();
    }
    await page.waitForTimeout(320); // 越过 180ms 翻页保护
  }
  await page.waitForURL("**/result", { timeout: 30_000 });

  // 结果页应出现四字母码
  await expect(page.getByText(/^[A-Z]{4}$/).first()).toBeVisible();

  // 结果页在空闲时段后台预渲染海报：离屏导出节点应出现（证明预渲染确实在跑）
  await expect(page.locator('[data-testid="poster-shell"]')).toHaveCount(1, {
    timeout: 20_000,
  });

  await page.getByRole("link", { name: "生成海报" }).click();
  await page.waitForURL("**/poster", { timeout: 15_000 });
  await expect(page.getByText("生成你的分享海报")).toBeVisible();

  // 分享页只展示生成结果：进入后应自动生成并出现可长按保存的图片
  await expect(page.getByAltText("可长按保存的 NMTI 海报")).toBeVisible({ timeout: 60_000 });

  // 模板收敛为两套：工牌版 / 说明书版；旧的暗黑截图版、牛皮纸报告单不再出现
  await expect(page.getByText("2 套模板")).toBeVisible();
  for (const gone of ["暗黑截图版", "牛皮纸报告单"]) {
    await expect(page.getByRole("button", { name: gone })).toHaveCount(0);
  }

  // 唯一尺寸：竖版 1080×1440 → 导出应为 2160×2880（2x）
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 60_000 }),
    page.getByRole("button", { name: "下载 PNG" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^NMTI-[A-Z]{4}-[A-Z]+\.png$/);
  const portrait = pngSize(readFileSync((await download.path())!));
  expect(portrait).toEqual({ width: 2160, height: 2880 });

  // 两套模板都切换一遍，确认图片能重新生成
  for (const name of ["说明书版", "工牌版"]) {
    await page.getByRole("button", { name }).click();
    await expect(page.getByAltText("可长按保存的 NMTI 海报")).toBeVisible({ timeout: 60_000 });
  }

  // 说明书版兜底：内容再多也不能把底部二维码挤出海报（溢出时裁内容、不裁页脚）
  await page.getByRole("button", { name: "说明书版" }).click();
  await expect(page.getByAltText("可长按保存的 NMTI 海报")).toBeVisible({ timeout: 60_000 });
  const manualBox = await page.evaluate(() => {
    const shell = document.querySelector('[data-testid="poster-shell"]');
    const footer = document.querySelector('[data-testid="manual-footer"]');
    if (!shell || !footer) return null;
    const s = shell.getBoundingClientRect();
    const f = footer.getBoundingClientRect();
    return { shellTop: s.top, shellBottom: s.bottom, footerTop: f.top, footerBottom: f.bottom };
  });
  expect(manualBox).not.toBeNull();
  expect(manualBox!.footerTop).toBeGreaterThanOrEqual(manualBox!.shellTop);
  expect(manualBox!.footerBottom).toBeLessThanOrEqual(manualBox!.shellBottom + 0.5);

  await page.screenshot({
    path: "tests/e2e/__screenshots__/poster.png",
    fullPage: true,
  });

  expect(badResponses).toEqual([]);
  expect(jsErrors).toEqual([]);
});