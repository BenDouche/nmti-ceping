import { test, expect, type Page } from "@playwright/test";

const PICKS = ["这就是我本人", "挺像的"];

/** 走一次完整答题，返回 { code: 四字母类型码, shareCode: 可分享的 NMTI 码 } */
async function completeQuiz(page: Page): Promise<{ code: string; shareCode: string }> {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "我准备好了，开始" }).click();
  for (let i = 0; i < 45; i += 1) {
    if (page.url().includes("/result")) break;
    const likert = page.getByRole("button", { name: PICKS[i % PICKS.length] });
    if (await likert.isVisible().catch(() => false)) await likert.click();
    else await page.locator(".nmti-card button[type=button]").first().click();
    await page.waitForTimeout(320);
  }
  await page.waitForURL("**/result", { timeout: 30_000 });
  await expect(page.getByText("我的 NMTI 码")).toBeVisible();

  const shareCode = (await page.getByLabel("NMTI 码").textContent())?.trim() ?? "";
  expect(shareCode.length).toBeGreaterThan(20);
  // 结果页上 "NMTI" 也满足四字母正则，需排除掉，只取类型码
  const code =
    (await page.getByText(/^(?!NMTI$)[A-Z]{4}$/).first().textContent())?.trim() ?? "";
  expect(code).toMatch(/^[A-Z]{4}$/);
  expect(code).not.toBe("NMTI");
  return { code, shareCode };
}

test("默认：人格图鉴全部锁定，进度为 0 / 18", async ({ page }) => {
  await page.goto("/types");
  await expect(page.getByText("已解锁 0 / 18")).toBeVisible();
  // 18 张卡片应全部为锁定占位（按无障碍标签计数，不受移动端/桌面端文案差异影响）
  const locked = page.locator('[aria-label="未解锁的人格图鉴"]');
  await expect(locked).toHaveCount(18);
  await expect(locked.first()).toBeVisible();
});

test("移动端：图鉴按 4 列网格排列，解锁前后格子高度一致", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/types");
  await expect(page.getByText("已解锁 0 / 18")).toBeVisible();

  const layout = await page.evaluate(() => {
    const cells = Array.from(
      document.querySelectorAll('[aria-label="未解锁的人格图鉴"]'),
    ) as HTMLElement[];
    const tops = new Set(cells.map((el) => Math.round(el.getBoundingClientRect().top)));
    const heights = new Set(cells.map((el) => Math.round(el.getBoundingClientRect().height)));
    return { count: cells.length, rows: tops.size, heights: [...heights] };
  });

  expect(layout.count).toBe(18);
  // 16 常规型 = 4 行；2 特殊型各跨 2 列 = 1 行 → 共 5 行，每行 4 列
  expect(layout.rows).toBe(5);
  // 锁定格子高度固定，保证解锁前后不跳动
  expect(layout.heights).toEqual([68]);
});

test("场景A：完成测评后解锁自身图鉴并展示进度与详情", async ({ page }) => {
  const { code } = await completeQuiz(page);

  // 结果页：进度模块显示 1 / 18
  await expect(page.getByText("已解锁 1 / 18")).toBeVisible();

  // 图鉴索引：目标码已点亮，其余仍锁定
  await page.goto("/types");
  await expect(page.getByText("已解锁 1 / 18")).toBeVisible();
  await expect(page.locator('[aria-label="未解锁的人格图鉴"]')).toHaveCount(17);
  await expect(page.getByRole("link", { name: new RegExp(code) }).first()).toBeVisible();

  // 图鉴详情：已解锁 → 展示完整画像
  await page.goto(`/types/${code}`);
  await expect(page.getByText("我的职场画像")).toBeVisible();
});

test("场景B：打开他人分享的结果链接，解锁对应图鉴", async ({ page, browser }) => {
  // 先在当前上下文完成测评，拿到一个可分享的码
  const { code, shareCode } = await completeQuiz(page);

  // 新开一个干净上下文（无本地记录），模拟收到链接的访客
  const baseURL = test.info().project.use.baseURL ?? "http://localhost:3000";
  const visitorContext = await browser.newContext({ baseURL });
  const visitor = await visitorContext.newPage();

  // 访客默认全锁
  await visitor.goto("/types");
  await expect(visitor.getByText("已解锁 0 / 18")).toBeVisible();

  // 打开分享链接 → 解锁被分享的类型
  await visitor.goto(`/r#${shareCode}`);
  await expect(visitor.getByText("15 维画像")).toBeVisible();

  // 该图鉴点亮，进度变 1 / 18
  await visitor.goto("/types");
  await expect(visitor.getByText("已解锁 1 / 18")).toBeVisible();
  await visitor.goto(`/types/${code}`);
  await expect(visitor.getByText("我的职场画像")).toBeVisible();

  await visitorContext.close();
});