
import fs from "node:fs";
import path from "node:path";

const SITE = "https://www.letsstudy.pro";
const SITEMAP = `${SITE}/sitemap.xml`;

async function main() {
  console.log("LetsStudy Pro URL Discovery Started");

  const response = await fetch(SITEMAP);

  if (!response.ok) {
    throw new Error(`Sitemap error: HTTP ${response.status}`);
  }

  const xml = await response.text();

  const urls = [
    ...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)
  ].map(match => match[1].trim());

  const unique = [...new Set(urls)];

  const output = "data/indexing/discovered-urls.json";

  fs.mkdirSync(path.dirname(output), {
    recursive: true
  });

  fs.writeFileSync(
    output,
    JSON.stringify({
      site: SITE,
      scannedAt: new Date().toISOString(),
      total: unique.length,
      urls: unique
    }, null, 2)
  );

  console.log(`Successfully discovered ${unique.length} URLs`);
}

main().catch(error => {
  console.error("URL Discovery Failed:", error.message);
  process.exit(1);
});
