// Click through the site and check every interactive part behaves.
//   node qa/interact.mjs [--site http://localhost:3100]
import { chromium } from "playwright";

const SITE = process.argv.includes("--site") ? process.argv[process.argv.indexOf("--site") + 1] : "http://localhost:3100";
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ ok, name, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};
const browser = await chromium.launch();

async function open(width = 1366, height = 860) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(SITE, { waitUntil: "networkidle" });
  return { ctx, page, errors };
}

/* ---------- tour: rooms, carousel, lightbox ---------- */
{
  const { ctx, page, errors } = await open();
  const heading = () => page.locator(".say h3 b").textContent();
  const ids = await page.locator("g.r").evaluateAll((gs) => gs.map((g) => g.dataset.r));
  let bad = [];
  for (const id of ids) {
    await page.locator(`g.r[data-r="${id}"]`).click();
    const current = await page.locator('g.r[aria-current="true"]').getAttribute("data-r");
    if (current !== id) bad.push(id);
  }
  check(`every plan room selects (${ids.length} rooms)`, bad.length === 0, bad.join(","));

  await page.locator('g.r[data-r="kitchen"]').focus();
  await page.keyboard.press("Enter");
  check("plan room selects from the keyboard", (await heading()) === "Kitchen");

  const empty = page.locator('g.r[aria-describedby="plan-no-photo"]');
  if (await empty.count()) {
    await empty.first().click();
    check("room without photos shows the plan crop", await page.getByText("Photos coming soon").isVisible());
  } else {
    check("room without photos shows the plan crop  (skipped, every room has photos)", true);
  }

  await page.locator('g.r[data-r="living"]').click();
  const counter = page.locator("#tour .relative > span").first();
  check("counter starts at 1 of 3", (await counter.textContent()) === "1 of 3", await counter.textContent());
  await page.getByRole("button", { name: "Next photo" }).first().click();
  await page.waitForTimeout(700);
  check("next button moves the carousel", (await counter.textContent()) === "2 of 3", await counter.textContent());
  // focus the visible slide (focusing another would scroll the reel to it)
  await page.getByRole("button", { name: /^Enlarge/ }).nth(1).focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(700);
  check("arrow key moves the carousel", (await counter.textContent()) === "3 of 3, Still from the walkthrough", await counter.textContent());

  await page.getByRole("button", { name: /^Enlarge: Front living from the hall/ }).click();
  const dialog = page.locator("dialog");
  check("tapping a photo opens the lightbox", await dialog.evaluate((d) => d.open));
  const src1 = await dialog.locator("img").getAttribute("src");
  await page.keyboard.press("ArrowRight");
  const src2 = await dialog.locator("img").getAttribute("src");
  check("lightbox arrow key changes photo", src1 !== src2);
  await dialog.getByRole("button", { name: "Previous photo" }).click();
  check("lightbox previous button", (await dialog.locator("img").getAttribute("src")) === src1);
  await page.mouse.click(5, 5);
  check("backdrop click closes the lightbox", !(await dialog.evaluate((d) => d.open)));

  /* ---------- walkthrough ---------- */
  // record every message the loader shows (a local fetch is too quick to catch by polling)
  await page.evaluate(() => {
    window.__status = [];
    const el = document.querySelector("#tour [role=status]");
    new MutationObserver(() => window.__status.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true });
  });
  await page.getByRole("button", { name: "Walkthrough", exact: true }).click();
  const status = page.locator("#tour [role=status]");
  await page.waitForTimeout(1500);
  const loadingText = (await page.evaluate(() => window.__status)).find((t) => / MB$/.test(t));
  check("walkthrough shows loading progress", /^Loading the walkthrough, [\d.]+ MB$/.test(loadingText ?? ""), loadingText);
  await page.waitForFunction(() => document.querySelector("#tour video").readyState >= 2, null, { timeout: 20000 });
  const videoSrc = await page.locator("#tour video").evaluate((v) => v.currentSrc);
  check("walkthrough plays from a Blob URL", videoSrc.startsWith("blob:"), videoSrc.slice(0, 30));
  check("loading message hides when ready", !(await status.isVisible()));
  check("walkthrough tab starts at the current room's time", (await heading()) === "Front living");

  await page.getByRole("button", { name: "Play", exact: true }).click();
  const dot = page.locator("circle.dot");
  const y0 = Number(await dot.getAttribute("cy"));
  await page.waitForTimeout(1500);
  const playing = await page.locator("#tour video").evaluate((v) => !v.paused && v.currentTime > 1.7);
  const y1 = Number(await dot.getAttribute("cy"));
  check("video plays and the marker moves", playing && y1 !== y0, `cy ${y0} -> ${y1}`);
  check("play button reads Pause while playing", (await page.locator("#tour .btn").filter({ hasText: "Pause" }).count()) === 1);
  await page.getByRole("button", { name: "Pause" }).click();

  const speed = page.getByRole("button", { name: "Playback speed" });
  const labels = [await speed.textContent()];
  for (let i = 0; i < 3; i++) {
    await speed.click();
    labels.push(await speed.textContent());
  }
  check("speed cycles Slow, Medium, Fast", labels.join(",") === "Slow,Medium,Fast,Slow", labels.join(","));

  await page.getByRole("slider", { name: "Position in the walkthrough" }).fill("3.5");
  await page.waitForTimeout(400);
  const t = await page.locator("#tour video").evaluate((v) => v.currentTime);
  check("seeking moves the video and room", Math.abs(t - 3.5) < 0.1 && (await heading()) === "Back garden", `t=${t.toFixed(2)}`);

  await page.locator('g.r[data-r="kitchen"]').click();
  await page.waitForTimeout(400);
  const tk = await page.locator("#tour video").evaluate((v) => v.currentTime);
  check("in walkthrough mode a room seeks to its time", Math.abs(tk - 2.4) < 0.1 && (await heading()) === "Kitchen", `t=${tk.toFixed(2)}`);

  await page.locator('g.r[data-r="bed2"]').click();
  check("room without a walkthrough time returns to photos", (await page.getByRole("button", { name: "Photos", exact: true }).getAttribute("aria-pressed")) === "true");
  check("no console errors in the tour", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

/* ---------- hero: Play the walkthrough ---------- */
{
  const { ctx, page } = await open();
  await page.getByRole("link", { name: "Play the walkthrough" }).click();
  await page.waitForFunction(() => { const v = document.querySelector("#tour video"); return v && !v.paused; }, null, { timeout: 20000 });
  await page.waitForTimeout(1500); // let the smooth scroll finish
  const inView = await page.locator("#grid").evaluate((g) => g.getBoundingClientRect().top < innerHeight);
  check("hero button switches to the walkthrough, scrolls and plays", inView);
  await ctx.close();
}

/* ---------- neighbourhood map ---------- */
{
  const { ctx, page, errors } = await open();
  await page.locator("#area").scrollIntoViewIfNeeded();
  const list = () => page.locator("#area .grid.gap-\\[2px\\] button");
  await page.getByRole("button", { name: "Transport" }).click();
  const first = await list().first().locator("b").textContent();
  const dists = await list().locator("em").evaluateAll((es) => es.map((e) => { const [v, u] = e.firstChild.textContent.split(" "); return u === "km" ? v * 1000 : +v; }));
  check("category shows its places, nearest first", first === "Graceville station" && dists.every((d, i) => !i || d >= dists[i - 1]), `${first}; ${dists.join(",")}`);
  check("category pill is pressed", (await page.getByRole("button", { name: "Transport" }).getAttribute("aria-pressed")) === "true");
  await list().nth(2).click();
  check("selecting from the list marks it", (await list().nth(2).getAttribute("aria-pressed")) === "true");
  const pill = await page.locator("#area svg text").filter({ hasText: (await list().nth(2).locator("b").textContent()) ?? "" }).count();
  check("selected place gets a label on the map", pill === 1);

  const img = page.locator("#area img");
  const before = await img.evaluate((i) => i.style.transform);
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.waitForTimeout(600);
  const zoomed = await img.evaluate((i) => i.style.transform);
  check("zoom in scales the map", before !== zoomed);
  const box = await page.locator("#area .aspect-square").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 60, { steps: 6 });
  await page.mouse.up();
  const dragged = await img.evaluate((i) => i.style.transform);
  check("dragging pans the zoomed map", dragged !== zoomed);
  await page.getByRole("button", { name: "Zoom out" }).click();
  check("zoom out returns to 1x", (await page.locator("#area .aspect-square").evaluate((m) => getComputedStyle(m).touchAction)) === "pan-y");

  // click a dot: the nearest-but-one school
  await page.getByRole("button", { name: "Schools" }).click();
  const dot = page.locator('#area svg circle[r="8.5"]').first();
  await dot.click({ force: true });
  const pressed = await list().evaluateAll((bs) => bs.findIndex((b) => b.getAttribute("aria-pressed") === "true"));
  check("tapping a map dot selects that place", pressed > 0, `index ${pressed}`);
  check("map attribution visible", await page.getByText("Map data © OpenStreetMap contributors").isVisible());
  check("no console errors on the map", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

/* ---------- day timeline ---------- */
{
  const { ctx, page } = await open();
  await page.locator("#day").scrollIntoViewIfNeeded();
  const buttons = page.locator("#day .tl button");
  const n = await buttons.count();
  const bad = [];
  for (let i = 0; i < n; i++) {
    const label = await buttons.nth(i).textContent();
    await buttons.nth(i).click();
    await page.waitForTimeout(1600);
    const current = await page.locator('#day .tl [aria-current="true"]').textContent();
    const clock = (await page.locator("#day .clock").textContent())?.replace(/\s/g, "");
    if (current !== label || clock !== label) bad.push(`${label}->${current}/${clock}`);
  }
  check(`day timeline jumps to each of ${n} moments`, bad.length === 0, bad.join(", "));
  await ctx.close();
}

/* ---------- gallery ---------- */
{
  const { ctx, page } = await open();
  await page.getByRole("button", { name: "Open photo: Main bedroom" }).click();
  const d = page.locator("dialog");
  check("gallery tile opens the lightbox", await d.evaluate((x) => x.open));
  const a = await d.locator("img").getAttribute("alt");
  await page.keyboard.press("ArrowRight");
  check("gallery lightbox steps with arrows", (await d.locator("img").getAttribute("alt")) !== a);
  await d.getByRole("button", { name: "Close" }).click();
  check("close button closes", !(await d.evaluate((x) => x.open)));
  await ctx.close();
}

/* ---------- overflow at 360 ---------- */
for (const w of [360, 390]) {
  const { ctx, page } = await open(w, 740);
  for (const y of [0, 0.25, 0.5, 0.75, 1]) {
    await page.evaluate((f) => scrollTo(0, f * document.body.scrollHeight), y);
    await page.waitForTimeout(150);
  }
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  check(`no horizontal overflow at ${w}px`, sw <= w, `scrollWidth ${sw}`);
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
