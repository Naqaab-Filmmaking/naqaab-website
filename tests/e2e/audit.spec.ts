import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { films } from "../../src/content/films";

const output = path.join(process.cwd(), "qa-report");
const guestRoutes = ["/", "/movies", "/movies/mannpasand", "/events", "/events/recruitments", "/events/10dfc-2026", "/events/10dfc-2026-premiere", "/join", "/login", "/watchlist", "/picks", "/p/not-a-page", "/not-a-page"];
const memberRoutes = ["/members", "/profile", "/welcome", "/account", "/studio", "/studio/sign-in", "/studio/list", "/studio/edit", "/studio/history", "/studio/people"];
const viewports = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "large-desktop", width: 1920, height: 1080 },
];
const slug = (route: string) => route === "/" ? "home" : route.slice(1).replaceAll("/", "--");
const safe = async (page: Page, route: string) => {
  const response = await page.goto(route, { waitUntil: "domcontentloaded", timeout: 20_000 });
  await page.locator("body").waitFor();
  await page.waitForTimeout(450);
  return response?.status() ?? 0;
};
test.beforeEach(async ({ page }) => {
  // Remote YouTube thumbnails time out in this audit environment. Preserve local art.
  await page.route(/\/_next\/image\?.*i\.ytimg\.com/i, route => route.fulfill({ status: 200, contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/kvkAAAAASUVORK5CYII=", "base64") }));
});
async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("member@naqaab.demo");
  await page.getByLabel("Password", { exact: true }).fill("naqaab-demo");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}
async function evidence(name: string, data: unknown) {
  await mkdir(path.join(output, "evidence"), { recursive: true });
  await writeFile(path.join(output, "evidence", name), JSON.stringify(data, null, 2));
}
async function capture(page: Page, folder: string, route: string) {
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 650) {
    await page.evaluate(value => scrollTo(0, value), y);
    await page.waitForTimeout(65);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(350);
  await mkdir(path.join(output, "screenshots", folder), { recursive: true });
  await page.screenshot({ path: path.join(output, "screenshots", folder, `${slug(route)}.png`), fullPage: true, animations: "disabled", timeout: 30_000 });
}
function watch(page: Page) {
  const errors: string[] = [];
  const failed: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("requestfailed", r => failed.push(`${r.method()} ${r.url()}: ${r.failure()?.errorText}`));
  return { errors, failed };
}

test("public routes, links, console and network", async ({ page }) => {
  const diagnostics = watch(page);
  const rows = [];
  for (const route of guestRoutes) {
    const status = await safe(page, route);
    const title = await page.title();
    const heading = await page.locator("h1").allTextContents();
    const links = await page.locator("a[href]").evaluateAll(nodes => nodes.map(n => ({ text: (n.textContent ?? "").trim().slice(0, 80), href: (n as HTMLAnchorElement).getAttribute("href") })));
    rows.push({ route, status, title, heading, linkCount: links.length, emptyLinks: links.filter(l => !l.href || l.href === "#") });
  }
  await evidence("public-routes.json", { rows, ...diagnostics });
  expect(rows.filter(r => r.status >= 500)).toEqual([]);
});

test("every source film detail route renders", async ({ page }) => {
  const rows = [];
  for (const film of films) {
    const route = `/movies/${film.slug}`;
    const status = await safe(page, route);
    rows.push({ route, status, title: await page.title() });
  }
  await evidence("film-routes.json", rows);
  expect(rows.filter(r => r.status !== 200)).toEqual([]);
});

test("authenticated routes and access boundaries", async ({ page }) => {
  const before = await safe(page, "/members");
  await page.waitForURL("**/login", { timeout: 12_000 });
  const guestPath = new URL(page.url()).pathname;
  await login(page);
  const rows = [];
  for (const route of memberRoutes) {
    const status = await safe(page, route);
    if (route === "/account") await page.waitForURL("**/profile");
    if (route.startsWith("/studio") && route !== "/studio/sign-in") await page.waitForURL("**/studio/sign-in");
    rows.push({ route, status, actual: new URL(page.url()).pathname, heading: await page.locator("h1").allTextContents() });
  }
  await evidence("member-routes.json", { before, guestPath, rows });
  expect(guestPath).toBe("/login");
});

test("populated member directory reaches interactive tiles", async ({ page }) => {
  await login(page);
  const rows = [];
  for (const viewport of [viewports[0], viewports[4]]) {
    await page.setViewportSize(viewport);
    const started = Date.now();
    await page.goto("/members", { waitUntil: "domcontentloaded" });
    await expect.poll(() => page.locator("main ul.relative.mt-12 > li").count(), { timeout: 30_000 }).toBeGreaterThan(100);
    rows.push({ viewport: viewport.name, tileCount: await page.locator("main ul.relative.mt-12 > li").count(), elapsedToTilesMs: Date.now() - started });
  }
  await evidence("member-load.json", rows);
});

test("navigation and discovery walkthrough", async ({ page }) => {
  await safe(page, "/");
  const homeLinks = await page.locator("a[href]").evaluateAll(nodes => nodes.map(n => (n as HTMLAnchorElement).getAttribute("href")));
  const tasks = ["/movies", "/events", "/join", "/login"];
  const discoveries = tasks.map(route => ({ route, present: homeLinks.some(link => link === route) }));
  await safe(page, "/movies");
  const search = page.getByRole("searchbox").first();
  const searchPresent = await search.count();
  if (searchPresent) { await search.fill("countdown"); await page.waitForTimeout(400); }
  await evidence("walkthrough.json", { discoveries, searchPresent, searchResults: await page.locator("body").innerText() });
  expect(discoveries.filter(d => !d.present)).toEqual([]);
});

test("film search, empty state and filter reset", async ({ page }) => {
  await safe(page, "/movies");
  const search = page.getByRole("searchbox");
  await search.fill("mannpasand");
  await expect(page).toHaveURL(/q=mannpasand/);
  await expect(page.getByText("Mannpasand", { exact: true }).first()).toBeVisible();
  await search.fill("qa-no-film-matches-98765");
  await expect(page.getByText(/No films match/)).toBeVisible();
  await page.getByRole("button", { name: "Back to browse" }).click();
  await expect(search).toHaveValue("");
  await expect(page).not.toHaveURL(/q=/);
});

test("home carousel and gallery keyboard controls", async ({ page }) => {
  await safe(page, "/");
  const tabs = page.getByRole("tablist", { name: "Slides" }).getByRole("tab");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  const photo = page.getByRole("button", { name: /^Open photo:/ }).first();
  await photo.scrollIntoViewIfNeeded();
  await photo.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const firstName = await dialog.getAttribute("aria-label");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).not.toHaveAttribute("aria-label", firstName ?? "");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("event filters and mobile filter sheet", async ({ page }) => {
  await page.setViewportSize(viewports[4]);
  await safe(page, "/events");
  const sidebar = page.locator("aside").filter({ has: page.getByRole("heading", { name: "Filters" }) });
  const category = sidebar.getByRole("button", { name: "Recruitment" });
  await category.click();
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await sidebar.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(category).toHaveAttribute("aria-pressed", "false");
  await page.setViewportSize(viewports[0]);
  await page.getByRole("button", { name: "Filters" }).first().click();
  await expect(page.getByRole("button", { name: "Close filters" })).toBeVisible();
  await page.getByRole("button", { name: "Close filters" }).click();
  await expect(page.getByRole("button", { name: "Close filters" })).toBeHidden();
});

test("member portrait modal opens and returns focus", async ({ page }) => {
  await login(page);
  await safe(page, "/members");
  const tile = page.locator("main ul.relative.mt-12 > li button").first();
  await tile.scrollIntoViewIfNeeded();
  await tile.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(tile).toBeFocused();
});

test("public form controls and registration dialog without submission", async ({ page }) => {
  await safe(page, "/join");
  const join = { inputs: await page.locator("input").count(), buttons: await page.getByRole("button").allTextContents() };
  await safe(page, "/events/recruitments");
  const register = page.getByRole("button", { name: /register/i }).first();
  const visible = await register.isVisible().catch(() => false);
  if (visible && await register.isEnabled()) {
    await register.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
  await evidence("form-interactions.json", join);
});

for (const viewport of viewports) {
  test(`responsive audit ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const routes = viewport.name === "mobile-375" || viewport.name === "desktop" ? guestRoutes : ["/", "/movies", "/events", "/join", "/login"];
    const rows = [];
    for (const route of routes) {
      const status = await safe(page, route);
      const metrics = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        windowWidth: innerWidth,
        overflow: document.documentElement.scrollWidth > innerWidth + 2,
        tinyTargets: [...document.querySelectorAll("button, a[href]")].filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24);
        }).length,
      }));
      rows.push({ route, status, ...metrics });
      if (viewport.name === "mobile-375" || viewport.name === "desktop") {
        await capture(page, viewport.name, route);
      }
    }
    await evidence(`responsive-${viewport.name}.json`, rows);
    expect(rows.filter(r => r.status >= 500)).toEqual([]);
  });
}

test("protected page screenshots at mobile and desktop", async ({ page }) => {
  await login(page);
  for (const viewport of [viewports[0], viewports[4]]) {
    await page.setViewportSize(viewport);
    for (const route of ["/members", "/profile", "/welcome", "/studio/sign-in"]) {
      await safe(page, route);
      await capture(page, viewport.name, route);
    }
  }
});

test("axe scan across public routes", async ({ page }) => {
  const rows = [];
  for (const route of guestRoutes) {
    await safe(page, route);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    rows.push({ route, violations: result.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, help: v.help, helpUrl: v.helpUrl, nodes: v.nodes.map(n => ({ target: n.target, failureSummary: n.failureSummary })) })), incomplete: result.incomplete.length });
  }
  await evidence("axe-public.json", rows);
});

test("axe scan authenticated routes", async ({ page }) => {
  await login(page);
  const rows = [];
  for (const route of memberRoutes) {
    await safe(page, route);
    // Some member pages redirect after loading (/account → /profile); scan the page it settles on.
    await page.waitForLoadState("networkidle").catch(() => {});
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    rows.push({ route, actual: new URL(page.url()).pathname, violations: result.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => ({ target: n.target, failureSummary: n.failureSummary })) })), incomplete: result.incomplete.length });
  }
  await evidence("axe-members.json", rows);
});

test("keyboard, reduced motion and 200 percent zoom", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await safe(page, "/");
  const reduced = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  await page.keyboard.press("Tab");
  const firstFocus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: document.activeElement?.textContent?.trim().slice(0, 60) }));
  await page.keyboard.press("Shift+Tab");
  await page.setViewportSize({ width: 720, height: 450 });
  await safe(page, "/join");
  const zoomReflow = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth + 2, width: document.documentElement.scrollWidth }));
  await evidence("keyboard-zoom.json", { reduced, firstFocus, zoomReflow });
  expect(reduced).toBe(true);
});
