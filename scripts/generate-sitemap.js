
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const DOMAIN = "https://www.letsstudy.pro";

const ignoredDirs = new Set([
  ".git",
  ".github",
  ".firebase",
  "node_modules",
  "scripts"
]);

const excludedFiles = new Set([
  "404.html",
  "index-auth.html",
  "login.html"
]);

const urls = new Map();

function scan(dir) {
  for (const item of fs.readdirSync(dir, {
    withFileTypes: true
  })) {
    if (item.name.startsWith(".")) continue;

    const file = path.join(dir, item.name);

    if (item.isDirectory()) {
      if (!ignoredDirs.has(item.name)) scan(file);
      continue;
    }

    if (!item.isFile() ||
        !item.name.toLowerCase().endsWith(".html")) continue;

    if (excludedFiles.has(item.name.toLowerCase())) continue;

    const html = fs.readFileSync(file, "utf8");

    const robots = html.match(
      /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i
    );

    if (robots && /noindex/i.test(robots[1])) continue;

    const relative = path.relative(ROOT, file)
      .split(path.sep)
      .map(encodeURIComponent)
      .join("/");

    const loc = `${DOMAIN}/${relative}`;

    const lastmod = fs.statSync(file)
      .mtime.toISOString().split("T")[0];

    urls.set(loc, lastmod);
  }
}

scan(ROOT);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls.entries()].map(([loc, date]) => `
  <url>
    <loc>${loc}</loc>
    <lastmod>${date}</lastmod>
  </url>`).join("")}
</urlset>`;

fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  xml
);

console.log(`Generated ${urls.size} URLs`);
