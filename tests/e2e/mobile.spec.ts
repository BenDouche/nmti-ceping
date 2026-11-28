import { test, expect, type Page } from "@playwright/test";

/** 断言整页无横向溢出；失败信息里带上越界元素，便于定位 */
async function expectNoHorizontalOverflow(page: Page, label: string) {
  const r = await page.evaluate(() => {
    const vw = window.innerWidth;
    const over: string[] = [];
    document.querySelectorAll("*").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.right > vw + 1) {
        const cls = (el.className || "").toString().slice(0, 60);
        over.push(`${el.tagName}.${cls} w=${Math.round(rect.width)}`);
      }
    });
    return { vw, scrollWidth: document.documentElement.scrollWidth, over: over.slice(0, 5) };
  });
  expect(
    r.scrollWidth,
    `${label} 出现横向溢出，越界元素：${r.over.join(" | ") || "—"}`,
  ).toBeLessThanOrEqual(r.vw + 1);
}

const WIDTHS = [320, 360, 375, 414];

test("各页面在 320/360/375/414 下均无横向溢出", async ({ page }) => {
  // 先完成一次答题写入 result，供 /result、/poster 等页面使用
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/quiz");
  await page.getByRole("button", { name: "我准备好了，开始" }).click();
  const PICKS = ["这就是我本人", "挺像的"];
  for (let i = 0; i < 45; i += 1) {
    if (page.url().includes("/result")) break;
    const likert = page.getByRole("button", { name: PICKS[i % PICKS.length] });
    if (await likert.isVisible().catch(() => false)) await likert.click();
    else await page.locator(".nmti-card button[type=button]").first().click();
    await page.waitForTimeout(320);
  }
  await page.waitForURL("**/result", { timeout: 30_000 });

  // 复用真实结果里的 NMTI 码，避免在测试里复刻编码逻辑
  const code = (await page.getByLabel("NMTI 码").textContent())?.trim() ?? "";
  expect(code.length).toBeGreaterThan(20);

  // 需要客户端水合的页面用 ready 文案等待，避免读到 loading 态造成假通过
  const routes: { path: string; ready?: string | RegExp }[] = [
    { path: "/" },
    { path: "/quiz" },
    { path: "/types" },
    { path: "/types/GHDP" },
    { path: "/dimensions/grind" },
    { path: "/tags/cattle" },
    { path: "/about" },
    { path: "/team" },
    { path: "/result", ready: "我的 NMTI 码" },
    { path: "/poster", ready: "生成你的分享海报" },
    { path: `/r#${code}`, ready: "15 维画像" },
    { path: `/team/join#m=${code}~${code}`, ready: /有人邀请你加入/ },
  ];

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    for (const { path, ready } of routes) {
      await page.goto(path);
      if (ready) await expect(page.getByText(ready).first()).toBeVisible({ timeout: 15_000 });
      // 留出布局/ResizeObserver 生效时间
      await page.waitForTimeout(250);
      await expectNoHorizontalOverflow(page, `${width}px ${path}`);
    }
  }
});