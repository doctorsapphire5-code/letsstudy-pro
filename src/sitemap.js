
/**
 * LetsStudy Pro SEO Toolkit
 * Sitemap XML + Sitemap Index + Image Sitemap
 * Based on the official Sitemaps protocol.
 */

import { escapeXml, isoDate, validateUrl } from "./utils.js";

const VALID_FREQ = new Set([
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never"
]);

function isValidUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    return validateUrl(value.trim()) === true;
  } catch {
    return false;
  }
}

function safeDate(value) {
  if (!value) return null;

  try {
    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) return null;

    return isoDate(date);
  } catch {
    return null;
  }
}

function safePriority(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) return null;

  return Math.max(0, Math.min(1, number));
}

function safeText(value) {
  if (typeof value !== "string") return "";
  return escapeXml(value.trim());
}

/**
 * Generate standard XML sitemap.
 *
 * @param {Array<{
 *   loc:string,
 *   lastmod?:string|Date,
 *   changefreq?:string,
 *   priority?:number,
 *   alternates?:Array<{hreflang:string,href:string}>
 * }>} urls
 * @returns {string}
 */
export function generateSitemap(urls = []) {
  if (!Array.isArray(urls)) {
    throw new TypeError("Sitemap URLs must be an array.");
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">'
  ];

  const seen = new Set();

  for (const entry of urls) {
    if (!entry || !isValidUrl(entry.loc)) continue;

    const loc = entry.loc.trim();

    if (seen.has(loc)) continue;
    seen.add(loc);

    lines.push("  <url>");
    lines.push(`    <loc>${safeText(loc)}</loc>`);

    const lastmod = safeDate(entry.lastmod);

    if (lastmod) {
      lines.push(`    <lastmod>${safeText(lastmod)}</lastmod>`);
    }

    if (
      typeof entry.changefreq === "string" &&
      VALID_FREQ.has(entry.changefreq)
    ) {
      lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    }

    if (entry.priority !== undefined) {
      const priority = safePriority(entry.priority);

      if (priority !== null) {
        lines.push(`    <priority>${priority.toFixed(1)}</priority>`);
      }
    }

    if (Array.isArray(entry.alternates)) {
      for (const alt of entry.alternates) {
        if (
          !alt ||
          typeof alt.hreflang !== "string" ||
          !/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(alt.hreflang) ||
          !isValidUrl(alt.href)
        ) {
          continue;
        }

        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${safeText(alt.hreflang)}" href="${safeText(alt.href.trim())}"/>`
        );
      }
    }

    lines.push("  </url>");
  }

  lines.push("</urlset>");

  return lines.join("\n");
}

/**
 * Generate sitemap index.
 *
 * @param {Array<{loc:string,lastmod?:string|Date}>} sitemaps
 * @returns {string}
 */
export function generateSitemapIndex(sitemaps = []) {
  if (!Array.isArray(sitemaps)) {
    throw new TypeError("Sitemaps must be an array.");
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];

  const seen = new Set();

  for (const sitemap of sitemaps) {
    if (!sitemap || !isValidUrl(sitemap.loc)) continue;

    const loc = sitemap.loc.trim();

    if (seen.has(loc)) continue;
    seen.add(loc);

    lines.push("  <sitemap>");
    lines.push(`    <loc>${safeText(loc)}</loc>`);

    const lastmod = safeDate(sitemap.lastmod);

    if (lastmod) {
      lines.push(`    <lastmod>${safeText(lastmod)}</lastmod>`);
    }

    lines.push("  </sitemap>");
  }

  lines.push("</sitemapindex>");

  return lines.join("\n");
}

/**
 * Generate Google Image Sitemap.
 *
 * @param {Array<{
 *   loc:string,
 *   images:Array<{loc:string,caption?:string,title?:string}>
 * }>} entries
 * @returns {string}
 */
export function generateImageSitemap(entries = []) {
  if (!Array.isArray(entries)) {
    throw new TypeError("Image sitemap entries must be an array.");
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
  ];

  const seenPages = new Set();

  for (const entry of entries) {
    if (!entry || !isValidUrl(entry.loc)) continue;

    const pageUrl = entry.loc.trim();

    if (seenPages.has(pageUrl)) continue;
    seenPages.add(pageUrl);

    if (!Array.isArray(entry.images) || entry.images.length === 0) {
      continue;
    }

    const validImages = entry.images.filter(
      (img) => img && isValidUrl(img.loc)
    );

    if (validImages.length === 0) continue;

    lines.push("  <url>");
    lines.push(`    <loc>${safeText(pageUrl)}</loc>`);

    const seenImages = new Set();

    for (const img of validImages) {
      const imageUrl = img.loc.trim();

      if (seenImages.has(imageUrl)) continue;
      seenImages.add(imageUrl);

      lines.push("    <image:image>");
      lines.push(`      <image:loc>${safeText(imageUrl)}</image:loc>`);

      if (img.caption) {
        lines.push(`      <image:caption>${safeText(img.caption)}</image:caption>`);
      }

      if (img.title) {
        lines.push(`      <image:title>${safeText(img.title)}</image:title>`);
      }

      lines.push("    </image:image>");
    }

    lines.push("  </url>");
  }

  lines.push("</urlset>");

  return lines.join("\n");
}
