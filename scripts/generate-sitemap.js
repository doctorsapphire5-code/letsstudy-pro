
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DOMAIN = "https://www.letsstudy.pro";

const IGNORE_DIRS = new Set([
  ".git",
  ".github",
  ".firebase",
  "node_modules",
  "scripts",
  "functions"
]);

const IGNORE_FILES = new Set([
  "404.html",
  "login.html",
  "index-auth.html",
  "admin.html"
]);

const pages = new Map();

function scan(dir) {
  for (const item of fs.readdirSync(dir, {
    withFileTypes: true
  })) {
    if (item.name.startsWith(".")) continue;

    const fullPath = path.join(dir, item.name);

    if (item.isDirectory()) {
      if (!IGNORE_DIRS.has(item.name)) scan(fullPath);
      continue;
    }

    if (
      !item.isFile() ||
      !item.name.toLowerCase().endsWith(".html")
    ) continue;

    if (IGNORE_FILES.has(item.name.toLowerCase())) continue;

    const html = fs.readFileSync(fullPath, "utf8");

    const robots = html.match(
      /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["']([^"']+)["'])[^>]*>/i
    );

    if (robots && /noindex/i.test(robots[1])) continue;

    const relative = path.relative(ROOT, fullPath)
      .split(path.sep)
      .map(encodeURIComponent)
      .join("/");

    const loc = `${DOMAIN}/${relative}`;

    const lastmod = fs.statSync(fullPath)
      .mtime.toISOString().split("T")[0];

    pages.set(loc, lastmod);
  }
}

scan(ROOT);

const urls = [...pages.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([loc, lastmod]) => `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`)
  .join("");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  sitemap,
  "utf8"
);

console.log(`SUCCESS: ${pages.size} pages added to sitemap.xml`);
