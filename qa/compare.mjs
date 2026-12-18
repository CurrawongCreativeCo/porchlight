// Screenshot the reference prototype and the Next.js site section by section,
// then build side-by-side images with a pixel diff.
//
//   node qa/compare.mjs [--ref http://localhost:4100] [--site http://localhost:3100]
//                       [--widths 390,768,1366] [--schemes light,dark] [--only hero,tour]
//
// Output: qa/out/<scheme>-<width>/<shot>.png (ref | site | diff) and a summary table.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const REF = args.ref ?? "http://localhost:4100";
const SITE = args.site ?? "http://localhost:3100";
const HEIGHTS = { 390: 844, 768: 1024, 1366: 860, 360: 740 };
const widths = (args.widths ?? "390,768,1366").split(",").map(Number);
const schemes = (args.schemes ?? "light,dark").split(",");
const only = args.only ? args.only.split(",") : null;
const OUT = path.resolve("qa/out");

const SECTIONS = [
  ["hero", "header"],
  ["intro", "#home"],
  ["tour", "#tour"],
  ["area", "#area"],
  ["gallery", "#gallery"],
  ["enquire", "#enquire"],
];
const MOMENTS = [0, 3, 5, 7]; // day moments 1, 4, 6 and 8

async function settle(page, scope) {
  await page.evaluate(async (sel) => {
    const root = sel ? document.querySelector(sel) : document;
    // Walk through the section so lazy images start loading, then wait for all of them.
    if (sel && root && root.id !== "day") {
      const r = root.getBoundingClientRect();
      const top = r.top + scrollY;
      document.documentElement.style.scrollBehavior = "auto";
      for (let y = top; y < top + r.height; y += innerHeight / 2) {
        scrollTo(0, y);
        await new Promise((res) => setTimeout(res, 120));
      }
    }
    const imgs = [...(root?.querySelectorAll("img") ?? [])];
    await Promise.race([
      Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))),
      new Promise((r) => setTimeout(r, 6000)),
    ]);
    await document.fonts.ready;
  }, scope);
  await page.waitForTimeout(250);
}

async function shoot(browser, base, width, scheme, dir, tag) {
  const ctx = await browser.newContext({
    viewport: { width, height: HEIGHTS[width] ?? 900 },
    colorScheme: scheme,
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await settle(page);
  const shots = {};
  for (const [name, sel] of SECTIONS) {
    if (only && !only.includes(name)) continue;
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await settle(page, sel);
    // Chromium can skip painting images when capturing beyond the viewport, so for
    // tall sections (none of which use viewport units) grow the window to fit.
    const vp = page.viewportSize();
    const box = await el.boundingBox();
    const grow = name !== "hero" && box && box.height > vp.height;
    if (grow) {
      await page.setViewportSize({ width: vp.width, height: Math.ceil(box.height) });
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await settle(page, sel);
    }
    shots[name] = await el.screenshot({ animations: "disabled" });
    if (grow) await page.setViewportSize(vp);
  }
  if (!only || only.includes("mapzoom")) {
    await page.locator("#area").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Zoom in" }).click();
    await page.waitForTimeout(700);
    shots.mapzoom = await page.locator("#area").screenshot({ animations: "disabled" });
  }
  if (!only || only.includes("day")) {
    for (const m of MOMENTS) {
      await page.evaluate((i) => {
        const day = document.getElementById("day");
        const r = day.getBoundingClientRect();
        const top = r.top + scrollY;
        const len = Math.max(1, r.height - innerHeight);
        document.documentElement.style.scrollBehavior = "auto";
        scrollTo(0, top + ((i + 0.5) / 8) * len);
      }, m);
      await page.waitForTimeout(900);
      await settle(page, "#day");
      shots[`day${m + 1}`] = await page.screenshot({ animations: "disabled" });
    }
  }
  await ctx.close();
  for (const [k, buf] of Object.entries(shots)) await writeFile(path.join(dir, `${k}-${tag}.png`), buf);
  return shots;
}

async function composite(browser, a, b, file) {
  const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
  const result = await page.evaluate(
    async ([a, b]) => {
      const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
      const [A, B] = await Promise.all([load(a), load(b)]);
      const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height);
      const c = document.createElement("canvas");
      c.width = w * 3 + 40; c.height = h + 30;
      const g = c.getContext("2d");
      g.fillStyle = "#888"; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#000"; g.font = "16px sans-serif";
      g.fillText(`reference ${A.width}x${A.height}`, 4, 20);
      g.fillText(`site ${B.width}x${B.height}`, w + 24, 20);
      g.fillText("diff", 2 * w + 44, 20);
      g.drawImage(A, 0, 30); g.drawImage(B, w + 20, 30);
      const ca = document.createElement("canvas"); ca.width = w; ca.height = h;
      const cb = document.createElement("canvas"); cb.width = w; cb.height = h;
      ca.getContext("2d").drawImage(A, 0, 0); cb.getContext("2d").drawImage(B, 0, 0);
      const da = ca.getContext("2d").getImageData(0, 0, w, h).data;
      const db = cb.getContext("2d").getImageData(0, 0, w, h).data;
      const out = g.createImageData(w, h);
      let bad = 0;
      for (let i = 0; i < da.length; i += 4) {
        const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
        const hit = d > 60;
        if (hit) bad++;
        out.data[i] = hit ? 255 : da[i] * 0.3; out.data[i + 1] = hit ? 0 : da[i + 1] * 0.3; out.data[i + 2] = hit ? 0 : da[i + 2] * 0.3; out.data[i + 3] = 255;
      }
      g.putImageData(out, 2 * w + 40, 30);
      return { url: c.toDataURL("image/png"), pct: (100 * bad) / (w * h), ref: [A.width, A.height], site: [B.width, B.height] };
    },
    ["data:image/png;base64," + a.toString("base64"), "data:image/png;base64," + b.toString("base64")],
  );
  await writeFile(file, Buffer.from(result.url.split(",")[1], "base64"));
  await page.close();
  return result;
}

const browser = await chromium.launch();
const rows = [];
for (const scheme of schemes) {
  for (const width of widths) {
    const dir = path.join(OUT, `${scheme}-${width}`);
    await mkdir(dir, { recursive: true });
    const [ref, site] = await Promise.all([
      shoot(browser, REF, width, scheme, dir, "ref"),
      shoot(browser, SITE, width, scheme, dir, "site"),
    ]);
    for (const k of Object.keys(ref)) {
      if (!site[k]) continue;
      const r = await composite(browser, ref[k], site[k], path.join(dir, `${k}.png`));
      rows.push({ scheme, width, shot: k, diff: r.pct.toFixed(2) + "%", ref: r.ref.join("x"), site: r.site.join("x") });
    }
  }
}
await browser.close();
console.table(rows);
