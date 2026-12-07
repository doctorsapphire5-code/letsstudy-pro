const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const { SITE, COLLECTIONS } = require("./config");
const { renderPreview } = require("./preview");

admin.initializeApp();
const db = admin.firestore();

// ---------------------------------------------------------------
// 1) /sitemap.xml  — dynamic, built from Firestore
// ---------------------------------------------------------------
const STATIC_PAGES = [
  ["index.html", "1.0", "weekly"],
  ["courses.html", "0.9", "daily"],
  ["resources.html", "0.9", "daily"],
  ["scholarships.html", "0.9", "daily"],
  ["careers.html", "0.9", "daily"],
  ["services.html", "0.9", "weekly"],
  ["skills.html", "0.8", "weekly"],
  ["videos.html", "0.8", "weekly"],
  ["teachers.html", "0.8", "weekly"],
  ["school-organization.html", "0.8", "monthly"],
  ["how-it-works.html", "0.8", "monthly"],
  ["trending.html", "0.7", "daily"],
  ["blog.html", "0.7", "daily"],
  ["announcement-details.html", "0.7", "weekly"],
  ["subscription.html", "0.7", "monthly"],
  ["testimonials.html", "0.6", "monthly"],
  ["statistics.html", "0.6", "weekly"],
  ["weather-climate.html", "0.6", "daily"],
  ["feedback.html", "0.6", "monthly"],
  ["features.html", "0.6", "monthly"],
  ["solutions.html", "0.6", "monthly"],
  ["sessions.html", "0.6", "monthly"],
  ["contact.html", "0.6", "monthly"],
  ["billing.html", "0.5", "monthly"],
  ["investment.html", "0.5", "monthly"],
  ["e-commerce.html", "0.5", "monthly"],
  ["banking.html", "0.5", "monthly"],
  ["ai-tools.html", "0.5", "monthly"],
  ["ai-emerging-technology.html", "0.5", "monthly"],
  ["ai-how-it-works.html", "0.5", "monthly"],
  ["security.html", "0.3", "yearly"],
  ["legal.html", "0.3", "yearly"],
  ["cookies.html", "0.3", "yearly"],
  ["copyright.html", "0.3", "yearly"],
  ["acceptable-use.html", "0.3", "yearly"],
];
const MAX_URLS = 50000;

const xmlEsc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
           .replace(/"/g, "&quot;").replace(/'/g, "&apos;");

function toDate(v) {
  if (!v) return null;
  const d = typeof v.toDate === "function" ? v.toDate() : new Date(v);
  return isNaN(d) ? null : d.toISOString().slice(0, 10);
}

function entry(loc, lastmod, changefreq, priority) {
  return (
    `  <url>\n    <loc>${xmlEsc(loc)}</loc>\n` +
    (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : "") +
    `    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
  );
}

exports.sitemap = onRequest({ region: "us-central1", memory: "512MiB" }, async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const urls = STATIC_PAGES.map(([p, pr, cf]) => entry(`${SITE}/${p}`, today, cf, pr));

    for (const c of COLLECTIONS) {
      let q = db.collection(c.name);
      if (c.where) q = q.where(...c.where);
      let snap;
      try {
        snap = await q.select(c.dateField).limit(MAX_URLS).get();
      } catch (e) {
        console.error(`Skipping ${c.name}:`, e.message);
        continue;
      }
      snap.forEach((doc) => {
        if (urls.length >= MAX_URLS) return;
        urls.push(entry(SITE + c.url(doc.id), toDate(doc.get(c.dateField)), c.changefreq, c.priority));
      });
    }

    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=600, s-maxage=3600");
    res.status(200).send(xml);
  } catch (err) {
    console.error(err);
    res.status(500).send("Sitemap error");
  }
});

// ---------------------------------------------------------------
// 2) /s/<key>/<docId>  — share preview (Open Graph + Twitter + favicon)
//    Reads the document's own image + favicon from Firestore.
//    Visitors are redirected to the real page instantly.
// ---------------------------------------------------------------
exports.share = onRequest({ region: "us-central1", memory: "256MiB" }, async (req, res) => {
  try {
    const parts = req.path.split("/").filter(Boolean); // ["s", key, id]
    const key = decodeURIComponent(parts[1] || "");
    const id = decodeURIComponent(parts[2] || "");
    const collection = COLLECTIONS.find((c) => c.key === key);

    if (!collection || !id || id.includes("/")) {
      res.set("Cache-Control", "public, max-age=300");
      return res.status(404).send(renderPreview({
        collection: null, id: "", data: {}, shareUrl: SITE + req.path, pageUrl: SITE + "/index.html",
      }));
    }

    const snap = await db.collection(collection.name).doc(id).get();
    const pageUrl = SITE + collection.url(id);
    const shareUrl = `${SITE}/s/${collection.key}/${encodeURIComponent(id)}`;
    const html = renderPreview({ collection, id, data: snap.exists ? snap.data() : {}, shareUrl, pageUrl });

    res.set("Content-Type", "text/html; charset=utf-8");
    res.set("Cache-Control", "public, max-age=300, s-maxage=600");
    res.status(snap.exists ? 200 : 404).send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send("Share error");
  }
});
