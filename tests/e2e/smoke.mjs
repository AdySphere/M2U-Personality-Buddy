// End-to-end smoke test against a running M2U Personality Buddy server in demo mode.
// Usage: BASE_URL=http://localhost:3000 CHROME_PATH=/usr/bin/google-chrome node tests/e2e/smoke.mjs
// The server must run with PAYMENTS_PROVIDER=sandbox and ADMIN_EMAILS=e2e-admin@example.com.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOTS = process.env.SCREENSHOT_DIR ?? "tests/e2e/screenshots";
mkdirSync(SHOTS, { recursive: true });
const run = Date.now();
const admin = { name: "Test Admin", email: "e2e-admin@example.com", password: "a-long-test-password-1" };
const member = { name: "Test Member", email: `e2e-member-${run}@example.com`, password: "a-long-test-password-2" };

let failures = 0;
const step = async (name, fn) => {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failures++;
    console.log(`  ✗ ${name}\n    ${String(e?.message ?? e).split("\n")[0]}`);
  }
};
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
const consoleErrors = [];
const newContext = async (viewport = { width: 1280, height: 860 }, { decided = true } = {}) => {
  const ctx = await browser.newContext({ viewport });
  // Signed-in journeys start with the cookie choice already made (essential only).
  if (decided) await ctx.addInitScript(() => localStorage.setItem("m2u_consent_v1", JSON.stringify({ analytics: false, decidedAt: new Date().toISOString() })));
  ctx.on("page", (p) => p.on("console", (m) => m.type() === "error" && consoleErrors.push(`${p.url()}: ${m.text()}`)));
  return ctx;
};

async function signUp(page, who) {
  await page.goto(`${BASE}/sign-up`);
  await page.fill("#displayName", who.name);
  await page.fill("#email", who.email);
  await page.fill("#password", who.password);
  await page.check('input[name="ageConfirmed"]');
  await page.check('input[name="termsAccepted"]');
  await page.click('button:has-text("Create account")');
  await page.waitForURL(/onboarding|dashboard/, { timeout: 15000 });
}

console.log("Public site");
const pub = await newContext(undefined, { decided: false });
const p = await pub.newPage();
await step("cookie banner asks first and remembers 'Essential only'", async () => {
  await p.goto(BASE);
  await p.getByRole("dialog", { name: "Your privacy choices" }).waitFor({ timeout: 5000 });
  await p.click('button:has-text("Essential only")');
  await p.reload();
  await p.waitForTimeout(500);
  expect(!(await p.getByRole("dialog", { name: "Your privacy choices" }).isVisible()), "banner shown again");
});
for (const path of ["/", "/story", "/explore", "/membership", "/perspectives", "/contact", "/legal/privacy", "/legal/ai-disclaimer", "/sign-in", "/sign-up", "/robots.txt", "/sitemap.xml", "/api/health"]) {
  await step(`GET ${path}`, async () => {
    const res = await p.goto(`${BASE}${path}`);
    expect(res.status() === 200, `status ${res.status()}`);
  });
}
await step("footer names the operator exactly", async () => {
  await p.goto(BASE);
  expect((await p.textContent("footer")).includes("M2U Personality Buddy is operated by AdySphere Co"), "operator line missing");
});
await step("unknown page shows the 404 page", async () => {
  const res = await p.goto(`${BASE}/this-does-not-exist`);
  expect(res.status() === 404, `status ${res.status()}`);
});
await step("portal redirects signed-out visitors", async () => {
  await p.goto(`${BASE}/journal`);
  expect(p.url().includes("/sign-in"), p.url());
});
await step("contact form accepts a message", async () => {
  await p.goto(`${BASE}/contact`);
  await p.fill('input[name="name"]', "E2E");
  await p.fill('input[name="email"]', "e2e@example.com");
  await p.fill('textarea[name="message"]', "This is an automated smoke-test message.");
  await p.click('button[type="submit"]');
  await p.getByText("Your message has been received").waitFor({ timeout: 10000 });
});
await step("sign-up refuses without the 18+ confirmation", async () => {
  await p.goto(`${BASE}/sign-up`);
  await p.fill("#displayName", "Under");
  await p.fill("#email", `under-${run}@example.com`);
  await p.fill("#password", "a-long-test-password-3");
  await p.check('input[name="termsAccepted"]');
  await p.click('button:has-text("Create account")');
  await p.waitForTimeout(1500);
  expect(p.url().includes("/sign-up"), "should stay on sign-up");
});
await p.goto(BASE);
await p.screenshot({ path: `${SHOTS}/home-desktop.png`, fullPage: true });
const mobile = await newContext({ width: 390, height: 844 });
const mp = await mobile.newPage();
await mp.goto(BASE);
await mp.screenshot({ path: `${SHOTS}/home-mobile.png` });
await mobile.close();

console.log("Member journey (admin account)");
const a = await newContext();
const page = await a.newPage();
await step("sign up", () => signUp(page, admin));
await step("onboarding → dashboard", async () => {
  if (!page.url().includes("onboarding")) await page.goto(`${BASE}/onboarding`);
  await page.locator('input[name="focus_areas"]').first().check({ force: true });
  await page.click('button:has-text("Next")');
  await page.click('button:has-text("Next")');
  await page.click('button:has-text("Go to my dashboard")');
  await page.waitForURL(/dashboard/, { timeout: 15000 });
});
await page.screenshot({ path: `${SHOTS}/dashboard.png` });
let journalUrl = "";
await step("write a journal entry", async () => {
  await page.goto(`${BASE}/journal/new`);
  await page.fill("#title", "E2E private reflection");
  await page.fill("#body", "Today I spoke up in a meeting for the first time.");
  await page.click('button:has-text("Save entry")');
  await page.waitForURL(/\/journal\/[^/]+\?saved=1/, { timeout: 15000 });
  journalUrl = page.url().split("?")[0];
});
let snapshotUrl = "";
await step("take a Discover yourself snapshot", async () => {
  await page.goto(`${BASE}/discover/take`);
  for (let pg = 0; pg < 5; pg++) {
    const sets = page.locator("fieldset");
    const n = await sets.count();
    for (let i = 0; i < n; i++) await sets.nth(i).locator('input[type="radio"]').nth((i + pg) % 5).check({ force: true });
    await page.click(pg < 4 ? 'button:has-text("Next")' : 'button:has-text("See my snapshot")');
  }
  await page.waitForURL(/\/discover\/[0-9a-f-]{36}$/, { timeout: 15000 });
  snapshotUrl = page.url();
  const main = await page.textContent("main");
  expect(main.includes("not a diagnosis"), "missing instrument note");
  expect(!/introvert|extrovert|neuroticism|\bMBTI\b/i.test(main), "label language on results page");
  expect(main.includes("ipip.ori.org"), "missing source line");
});
await step("rewrite a trait in my own words", async () => {
  await page.getByRole("button", { name: /That's not quite me/ }).first().click();
  await page.locator('textarea[name="description"]').fill("I enjoy people but need quiet mornings.");
  await page.getByRole("button", { name: "Save", exact: true }).first().click();
  await page.getByText("I enjoy people but need quiet mornings.").first().waitFor({ timeout: 10000 });
});
await step("add a suggested exercise to goals", async () => {
  await page.getByRole("button", { name: "Add to my goals" }).first().click();
  await page.getByText("Added to your goals").first().waitFor({ timeout: 10000 });
});
await step("create a goal with steps", async () => {
  await page.goto(`${BASE}/goals/new`);
  await page.fill("#title", "Introduce myself confidently");
  await page.fill("#steps", "Draft a 30-second introduction\nPractise it twice");
  await page.click('button:has-text("Create goal")');
  await page.waitForURL((u) => /\/goals\/[^/]+$/.test(u.pathname) && !u.pathname.endsWith("/new"), { timeout: 15000 });
  await page.getByText("Practise it twice").waitFor({ timeout: 5000 });
});
await step("save a confidence check-in", async () => {
  await page.goto(`${BASE}/check-in`);
  const groups = await page.locator("fieldset").count();
  for (let i = 0; i < groups; i++) await page.locator("fieldset").nth(i).locator('input[type="radio"]').nth(2).check({ force: true });
  await page.click('button:has-text("Save check-in")');
  await page.getByText("Saved").first().waitFor({ timeout: 10000 });
});
await step("complete a reflection activity", async () => {
  await page.goto(`${BASE}/worlds/know-yourself/strengths-in-action`);
  const boxes = page.locator("form textarea");
  const n = await boxes.count();
  for (let i = 0; i < n; i++) await boxes.nth(i).fill("A thoughtful answer for the smoke test.");
  await page.click('button:has-text("Save reflection")');
  await page.getByText("Reflection saved").waitFor({ timeout: 10000 });
});
await step("play a scenario to the end and save", async () => {
  await page.goto(`${BASE}/scenarios/group-project`);
  for (let i = 0; i < 10; i++) {
    if (await page.getByText("Pause and reflect").isVisible()) break;
    await page.locator("fieldset ul li button").first().click();
    await page.locator('button:has-text("Continue"), button:has-text("Reflect")').first().click();
  }
  await page.fill("#reflection", "I would ask for a turn to speak.");
  await page.click('button:has-text("Save reflection")');
  await page.getByText("Saved to your progress").waitFor({ timeout: 10000 });
});
await step("interview lab gives checklist feedback", async () => {
  await page.goto(`${BASE}/interview/general`);
  await page.fill("#answer", "I am a curious person who enjoys working with others. For example, last year I organised a 3-week project for 40 students and learned how to plan and listen.");
  await page.click('button:has-text("Get feedback")');
  await page.getByText("Automated structure checklist").waitFor({ timeout: 10000 });
});
await step("SORA page explains when AI isn't configured", async () => {
  await page.goto(`${BASE}/sora`);
  expect((await page.textContent("main")).match(/SORA/), "SORA page missing");
});
await step("practice studio loads", async () => {
  const res = await page.goto(`${BASE}/practice`);
  expect(res.status() === 200, `status ${res.status()}`);
});
await step("sandbox upgrade to Growth", async () => {
  await page.goto(`${BASE}/settings/membership/sandbox-checkout?plan=growth&interval=month`);
  await page.click('button:has-text("Simulate successful payment")');
  await page.waitForURL(/upgraded=1/, { timeout: 15000 });
  expect((await page.textContent("main")).includes("Growth"), "Growth not shown");
});
await step("data export contains own journal", async () => {
  const res = await page.request.get(`${BASE}/api/account/export`);
  expect(res.status() === 200, `status ${res.status()}`);
  expect((await res.text()).includes("E2E private reflection"), "journal missing from export");
});
await step("admin dashboard is available to the admin", async () => {
  const res = await page.goto(`${BASE}/admin`);
  expect(res.status() === 200, `status ${res.status()}`);
  await page.screenshot({ path: `${SHOTS}/admin.png` });
});
await step("admin pages never show journal content", async () => {
  for (const path of ["/admin", "/admin/users", "/admin/audit"]) {
    await page.goto(`${BASE}${path}`);
    expect(!(await page.content()).includes("Today I spoke up"), `${path} leaks journal body`);
  }
});

console.log("Second member (isolation)");
const b = await newContext();
const other = await b.newPage();
await step("sign up second member", () => signUp(other, member));
await step("cannot open the first member's journal entry", async () => {
  const res = await other.goto(journalUrl);
  expect(res.status() === 404, `status ${res.status()}`);
  expect(!(await other.content()).includes("Today I spoke up"), "journal body leaked");
});
await step("cannot open the first member's snapshot", async () => {
  const res = await other.goto(snapshotUrl);
  expect(res.status() === 404, `status ${res.status()}`);
});
await step("admin area is hidden from members", async () => {
  const res = await other.goto(`${BASE}/admin`);
  expect(res.status() === 404, `status ${res.status()}`);
});
await step("Growth-only activity is gated for Explorer", async () => {
  await other.goto(`${BASE}/worlds/know-yourself/identity-layers`);
  expect((await other.textContent("main")).match(/Growth/), "no upgrade prompt");
});
await step("delete account", async () => {
  await other.goto(`${BASE}/settings`);
  await other.fill('input[name="confirm"]', "DELETE");
  await other.click('button:has-text("Delete my account")');
  await other.waitForURL(/account_deleted=1/, { timeout: 15000 });
});

await browser.close();
const relevant = consoleErrors.filter((e) => !/Failed to load resource: the server responded with a status of 404/.test(e));
if (relevant.length) {
  console.log(`\nBrowser console errors (${relevant.length}):`);
  for (const e of relevant.slice(0, 15)) console.log("  - " + e.slice(0, 300));
}
console.log(failures ? `\n${failures} step(s) failed` : "\nAll steps passed");
process.exit(failures || relevant.length ? 1 : 0);
