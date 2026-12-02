// Mobile overflow check: every built page at 390px must not exceed the viewport width.
// Runs in Chromium and WebKit. Usage (after `npm run build`, with Playwright browsers installed):
//   node scripts/check-mobile-overflow.mjs
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { createRequire } from "node:module";

const WIDTH = 390;
const HEIGHT = 844;
const OUT = join(process.cwd(), "out");
if (!existsSync(join(OUT, "index.html"))) {
  console.error("No out/index.html. Run npm run build first.");
  process.exit(1);
}

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json",
};

const server = createServer((req, res) => {
  let url = decodeURIComponent((req.url || "/").split("?")[0]);
  if (url.endsWith("/")) url += "index.html";
  const file = join(OUT, url);
  if (!file.startsWith(OUT)) { res.writeHead(403); res.end(); return; }
  try {
    const st = statSync(file);
    if (st.isDirectory()) {
      res.writeHead(301, { Location: url.endsWith("/") ? url : url + "/" });
      res.end();
      return;
    }
    res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404); res.end("not found");
  }
});

function routesFrom(dir = OUT, prefix = "") {
  const routes = [];
  const walk = (d, p) => {
    for (const name of readdirSync(d, { withFileTypes: true })) {
      if (name.name === "monaco" || name.name.startsWith("_")) continue;
      if (name.isDirectory()) walk(join(d, name.name), `${p}/${name.name}`);
      else if (name.name === "index.html") routes.push(p === "" ? "/" : `${p}/`);
    }
  };
  walk(dir, prefix);
  return routes;
}

function resolvePlaywright() {
  const require = createRequire(import.meta.url);
  const candidates = [
    "playwright",
    "/workspace/fde-ux/pw/node_modules/playwright",
    "/workspace/fde-tools/node_modules/playwright",
  ];
  for (const c of candidates) {
    try { return require(c); } catch {}
  }
  throw new Error("playwright is not installed. npm install playwright && npx playwright install chromium webkit");
}

const browsers = process.argv.slice(2).length ? process.argv.slice(2) : ["chromium", "webkit"];

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;
const routes = routesFrom();
const { chromium, webkit } = resolvePlaywright();
const launchers = { chromium, webkit };

const failures = [];
for (const name of browsers) {
  const type = launchers[name];
  if (!type) throw new Error(`unknown browser ${name}`);
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  for (const route of routes) {
    const resp = await page.goto(origin + route, { waitUntil: "domcontentloaded", timeout: 30000 });
    if (!resp || !resp.ok()) {
      failures.push(`${name} ${route} HTTP ${resp ? resp.status() : "no response"}`);
      continue;
    }
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const scrollW = Math.max(doc.scrollWidth, body.scrollWidth);
      const clientW = doc.clientWidth;
      const offenders = [];
      if (scrollW > clientW + 1) {
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.width > clientW + 1) {
            offenders.push({ tag: el.tagName, cls: (el.className || "").toString().slice(0, 80), w: Math.round(r.width) });
          }
        }
      }
      return { scrollW, clientW, offenders: offenders.slice(0, 8) };
    });
    if (overflow.scrollW > overflow.clientW + 1) {
      failures.push(`${name} ${route} scrollWidth=${overflow.scrollW} clientWidth=${overflow.clientW} ${JSON.stringify(overflow.offenders)}`);
    }
  }
  await browser.close();
  console.log(`${name}: checked ${routes.length} routes at ${WIDTH}px`);
}

server.close();
if (failures.length) {
  console.error(`OVERFLOW ${failures.length}`);
  for (const f of failures) console.error(" ", f);
  process.exit(1);
}
console.log(`OK: no overflow at ${WIDTH}px in ${browsers.join(" and ")} (${routes.length} pages each)`);
