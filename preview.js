const { SITE, DEFAULTS } = require("./config");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
           .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// First non-empty value among the given field names (arrays -> first item).
function pick(data, fields) {
  for (const f of fields) {
    let v = data[f];
    if (Array.isArray(v)) v = v[0];
    if (v && typeof v === "object") v = v.url || v.src || v.downloadURL || "";
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

// Social crawlers need absolute https URLs.
function absUrl(u) {
  if (!u) return "";
  if (u.startsWith("//")) return "https:" + u;
  if (u.startsWith("/")) return SITE + u;
  if (u.startsWith("http://")) return "https://" + u.slice(7);
  return /^https:\/\//.test(u) ? u : "";
}

function clean(text, max) {
  const t = String(text || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

function guessType(url) {
  const ext = (url.split("?")[0].match(/\.(png|jpe?g|gif|webp|svg|ico)$/i) || [])[1];
  if (!ext) return "";
  const e = ext.toLowerCase();
  return { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon" }[e];
}

function renderPreview({ collection, id, data, shareUrl, pageUrl }) {
  const d = data || {};
  const c = collection || { titleFields: [], descFields: [], imageFields: [], iconFields: [] };
  const title = clean(pick(d, c.titleFields), 90) || DEFAULTS.title;
  const fullTitle = title === DEFAULTS.title ? title : `${title} | LetsStudy Pro`;
  const description = clean(pick(d, c.descFields), 200) || DEFAULTS.description;
  const image = absUrl(pick(d, c.imageFields)) || DEFAULTS.image;
  const icon = absUrl(pick(d, c.iconFields)) || absUrl(pick(d, c.imageFields)) || DEFAULTS.icon;
  const iconType = guessType(icon);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${esc(pageUrl)}">
<link rel="icon" href="${esc(icon)}"${iconType ? ` type="${iconType}"` : ""}>
<link rel="apple-touch-icon" href="${esc(icon)}">

<meta property="og:site_name" content="LetsStudy Pro">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(shareUrl)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:secure_url" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(title)}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="twitter:image:alt" content="${esc(title)}">
<script>location.replace(${JSON.stringify(pageUrl).replace(/</g, "\\u003c")});</script>
</head>
<body>
<p><a href="${esc(pageUrl)}">${esc(title)}</a></p>
</body>
</html>
`;
}

module.exports = { renderPreview, pick, absUrl, clean };
