/**
 * Submits changed URLs to IndexNow (Bing, Yandex, Naver, Seznam). Copilot and
 * ChatGPT search lean on Bing's index, so this shortens the time between a
 * deploy and those engines seeing the change.
 *
 * Incremental by default: each sitemap URL is mapped to its built HTML file,
 * hashed, and only URLs whose bytes changed since the last run are submitted.
 * Bing's Webmaster Tools explicitly warns against re-submitting the whole site
 * on every deploy ("Avoid IndexNow Batch Mode"): it loads their servers and can
 * delay the very pages you wanted crawled.
 *
 * State lives in .indexnow-state.json at the repo root (gitignored).
 *
 *   npm run indexnow               # submit only new/changed URLs
 *   npm run indexnow -- --all      # force a full submission (one-off)
 *   npm run indexnow -- --baseline # record current hashes without submitting
 *   npm run indexnow -- --dry-run  # report what would be submitted
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out");
const STATE_FILE = path.join(ROOT, ".indexnow-state.json");
const KEY = "31b5dacac73d2e7b1868592828d6f1f9";
const HOST = "wrightkit.com";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH_SIZE = 200;
const BATCH_PAUSE_MS = 1500;

const args = new Set(process.argv.slice(2));
const FORCE_ALL = args.has("--all");
const BASELINE = args.has("--baseline");
const DRY_RUN = args.has("--dry-run");

function collectUrls() {
  const urls = new Set();
  for (const file of fs.readdirSync(OUT_DIR)) {
    if (!/^sitemap.*\.xml$/.test(file)) continue;
    const xml = fs.readFileSync(path.join(OUT_DIR, file), "utf-8");
    const re = /<loc>(.*?)<\/loc>/g;
    let m;
    while ((m = re.exec(xml)) !== null) {
      if (m[1].includes("/sitemap")) continue;
      urls.add(m[1]);
    }
  }
  return [...urls];
}

/** https://wrightkit.com/a/b/ -> out/a/b/index.html ; / -> out/index.html */
function urlToFile(url) {
  const pathname = new URL(url).pathname;
  if (pathname === "/") return path.join(OUT_DIR, "index.html");
  return path.join(OUT_DIR, decodeURIComponent(pathname).replace(/^\/|\/$/g, "").replace(/\//g, path.sep), "index.html");
}

function loadState() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf-8"));
    if (raw && typeof raw.hashes === "object") return raw;
  } catch {
    /* missing or unreadable: treat as first run */
  }
  return { version: 1, hashes: {} };
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 0) + "\n", "utf-8");
}

function hashFile(file) {
  try {
    return crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 16);
  } catch {
    return null;
  }
}

async function submit(urls) {
  const body = {
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  };
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  console.log(`[indexnow] submitted ${urls.length} URLs -> HTTP ${res.status}`);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`[indexnow] ${text.slice(0, 300)}`);
    process.exitCode = 1;
    return false;
  }
  return true;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const urls = collectUrls();
  if (!urls.length) {
    console.error("[indexnow] no URLs found in out/; run npm run build first");
    process.exitCode = 1;
    return;
  }

  const state = loadState();
  const firstRun = Object.keys(state.hashes).length === 0;
  const nextHashes = {};
  const changed = [];
  const unchanged = [];
  const missing = [];

  for (const url of urls) {
    const file = urlToFile(url);
    const hash = hashFile(file);
    if (!hash) {
      missing.push(url);
      continue;
    }
    nextHashes[url] = hash;
    const previous = state.hashes[url];
    if (FORCE_ALL || firstRun || previous !== hash) changed.push(url);
    else unchanged.push(url);
  }

  const mode = FORCE_ALL ? "full (--all)" : firstRun ? "first run (baseline)" : "incremental";
  console.log(`[indexnow] sitemap URLs: ${urls.length} | mode: ${mode}`);
  console.log(`[indexnow] changed/new: ${changed.length} | unchanged: ${unchanged.length} | no html: ${missing.length}`);
  if (missing.length) console.log(`[indexnow] not built (skipped): ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? " ..." : ""}`);

  if (BASELINE) {
    saveState({ version: 1, hashes: nextHashes });
    console.log(`[indexnow] baseline recorded for ${Object.keys(nextHashes).length} URLs; nothing submitted`);
    return;
  }

  if (!changed.length) {
    console.log("[indexnow] nothing to submit");
    if (!DRY_RUN) saveState({ version: 1, hashes: nextHashes });
    return;
  }

  if (DRY_RUN) {
    console.log(`[indexnow] dry run, would submit ${changed.length}:`);
    for (const u of changed.slice(0, 20)) console.log("   ", u);
    if (changed.length > 20) console.log(`    ... and ${changed.length - 20} more`);
    return;
  }

  let ok = true;
  for (let i = 0; i < changed.length; i += BATCH_SIZE) {
    ok = (await submit(changed.slice(i, i + BATCH_SIZE))) && ok;
    if (i + BATCH_SIZE < changed.length) await sleep(BATCH_PAUSE_MS);
  }

  // Only remember the new hashes when every batch was accepted, so a failed
  // run retries the same URLs next time instead of silently losing them.
  if (ok) saveState({ version: 1, hashes: nextHashes });
  else console.error("[indexnow] state not updated; the same URLs will be retried");
}

main();
