
import fs from "node:fs";
import path from "node:path";

const BASE = "https://www.letsstudy.pro";
const SITEMAP = `${BASE}/sitemap.xml`;

const output = "data/indexing/discovered-urls.json";

fs.mkdirSync(path.dirname(output), { recursive: true });

async function main() {
  const response = await fetch(SITEMAP);

  if (!response.ok) {
    throw new Error(`Sitemap HTTP ${response.status}`);
  }

  const xml = await response.text();

  const urls = [
    ...xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)
  ].map(match => match[1].trim());

  const unique = [...new Set(urls)];

  fs.writeFileSync(
    output,
    JSON.stringify({
      website: BASE,
      scannedAt: new Date().toISOString(),
      total: unique.length,
      urls: unique
    }, null, 2)
  );

  console.log(`Discovered ${unique.length} URLs`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
