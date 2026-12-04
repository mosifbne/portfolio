// Local preview: builds the site, then serves the Worker with Node's built-in
// SQLite standing in for Cloudflare D1. No installs needed (Node 22.5+).
// Usage: node scripts/dev.mjs [port]   — scores go to .local/leaderboard.db
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { resolve, join, extname, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL, fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.argv[2]) || 8787;
execFileSync(process.execPath, ["scripts/build.mjs"], { stdio: "inherit" });

await mkdir(".local", { recursive: true });
const sqlite = new DatabaseSync(".local/leaderboard.db");
const hasTable = sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='runner_scores'").get();
if (!hasTable) sqlite.exec(await readFile("drizzle/0000_leaderboard.sql", "utf8"));

// Minimal D1 shape used by worker/index.js: prepare(sql)[.bind(...)].all()/.run()
const DB = {
  prepare(sql) {
    const make = args => ({
      bind: (...a) => make(a),
      all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
      run: async () => { sqlite.prepare(sql).run(...args); return { success: true }; },
    });
    return make([]);
  },
};

// Node treats .js as CommonJS here, so load the built Worker as an ES module copy.
await writeFile(".local/worker.mjs", await readFile("dist/server/index.js", "utf8"));
const worker = (await import(pathToFileURL(".local/worker.mjs").href + "?t=" + Date.now())).default;

// Mirror Cloudflare Workers static assets ([assets] directory = "static" in wrangler.toml):
// a request that matches a file in static/ gets the file, everything else goes to the Worker.
// Like the default html_handling ("auto-trailing-slash"), a folder serves its index.html,
// "/folder" redirects to "/folder/", and "/page" serves page.html.
const staticRoot = resolve("static");
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
  ".mp4": "video/mp4", ".webm": "video/webm", ".woff2": "font/woff2",
};
async function staticAsset(pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { return null; }
  const file = resolve(staticRoot, "." + rel);
  if (file !== staticRoot && !file.startsWith(staticRoot + sep)) return null;
  const isFile = async p => (await stat(p).catch(() => null))?.isFile();
  const isDir = async p => (await stat(p).catch(() => null))?.isDirectory();
  if (rel.endsWith("/")) return (await isFile(join(file, "index.html"))) ? { file: join(file, "index.html") } : null;
  if (await isFile(file)) return { file };
  if ((await isDir(file)) && (await isFile(join(file, "index.html")))) return { redirect: pathname + "/" };
  if (await isFile(file + ".html")) return { file: file + ".html" };
  return null;
}

createServer(async (req, res) => {
  try {
    const url = "http://" + req.headers.host + req.url;
    if (["GET", "HEAD"].includes(req.method)) {
      const hit = await staticAsset(new URL(url).pathname);
      if (hit?.redirect) return res.writeHead(307, { Location: hit.redirect }).end();
      if (hit) {
        res.writeHead(200, { "Content-Type": types[extname(hit.file).toLowerCase()] || "application/octet-stream" });
        return res.end(req.method === "HEAD" ? undefined : await readFile(hit.file));
      }
    }
    const hasBody = !["GET", "HEAD"].includes(req.method);
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: hasBody ? Readable.toWeb(req) : undefined,
      duplex: hasBody ? "half" : undefined,
    });
    const response = await worker.fetch(request, { DB });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end("Local server error");
  }
}).listen(port, () => console.log("Portfolio running at http://localhost:" + port));
