
import fs from "node:fs";
import path from "node:path";
import admin from "firebase-admin";

const DOMAIN = "https://www.letsstudy.pro";
const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "sitemap.xml");

// Collections zinazoweza kuwa na maudhui ya umma.
// Collections za siri kama users, admins, payments na wallets hazipo hapa.
const PUBLIC_COLLECTIONS = [
  "courses",
  "premiumCourses",
  "lessons",
  "premiumCourseModules",
  "premiumCourseResources",
  "resources",
  "blogPosts",
  "posts",
  "communityPosts",
  "premiumCommunityPosts",
  "scholarships",
  "services",
  "careers",
  "videos",
  "playlists",
  "businesses",
  "testimonials",
  "announcements",
  "courseFAQs",
  "channels",
  "groups",
  "marketplace",
  "freelancers",
  "freelancer",
  "schoolsOrganizations",
  "teachers",
  "creators",
  "features",
  "sponsors",
  "partnerships",
  "certificateTemplates",
  "groupCategories",
  "videoCategories",
  "communityTopics",
  "premiumCourseFAQs",
  "premiumCourseAssignments",
  "premiumCourseQuizzes",
  "premiumCourseCertificates",
  "premiumCourseQuestions",
  "premiumCourseAnnouncements"
];

// Route templates za mfano.
// Hakikisha zinafanana na routes halisi za website yako.
// Unaweza kuondoa route yoyote ambayo website yako haitumii.
const ROUTES = {
  courses: "/course/{slug}",
  premiumCourses: "/premium-course/{slug}",
  lessons: "/lesson/{slug}",
  blogPosts: "/blog/{slug}",
  posts: "/post/{slug}",
  communityPosts: "/community/post/{slug}",
  premiumCommunityPosts: "/premium-community/post/{slug}",
  scholarships: "/scholarship/{slug}",
  services: "/service/{slug}",
  careers: "/career/{slug}",
  videos: "/video/{slug}",
  playlists: "/playlist/{slug}",
  businesses: "/business/{slug}",
  testimonials: "/testimonials",
  announcements: "/announcements",
  resources: "/resource/{slug}",
  marketplace: "/marketplace/{slug}",
  freelancers: "/freelancer/{slug}",
  freelancer: "/freelancer/{slug}",
  channels: "/channel/{slug}",
  groups: "/group/{slug}",
  teachers: "/teacher/{slug}",
  creators: "/creator/{slug}",
  sponsors: "/sponsors",
  partnerships: "/partnerships",
  schoolsOrganizations: "/schools",
  features: "/features",
  groupCategories: "/groups",
  videoCategories: "/videos",
  communityTopics: "/community",
  courseFAQs: "/faqs",
  premiumCourseFAQs: "/premium-course/faqs",
  premiumCourseModules: "/premium-course/module/{slug}",
  premiumCourseResources: "/premium-course/resource/{slug}",
  premiumCourseAssignments: "/premium-course/assignment/{slug}",
  premiumCourseQuizzes: "/premium-course/quiz/{slug}",
  premiumCourseCertificates: "/premium-course/certificate/{slug}",
  premiumCourseQuestions: "/premium-course/question/{slug}",
  premiumCourseAnnouncements: "/premium-course/announcements"
};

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
  "admin.html",
  "dashboard.html"
]);

const urls = new Map();

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function addUrl(rawUrl, lastmod) {
  if (!rawUrl) return;

  try {
    const url = new URL(rawUrl, DOMAIN);

    if (url.protocol !== "https:") return;
    if (url.hostname !== "www.letsstudy.pro") return;
    if (url.search || url.hash) return;

    const loc = url.href;
    const date = lastmod
      ? new Date(lastmod).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    urls.set(loc, date);
  } catch {
    console.warn("URL imeachwa kwa sababu si sahihi:", rawUrl);
  }
}

function getDate(value) {
  if (!value) return null;

  if (value.toDate && typeof value.toDate === "function") {
    return value.toDate();
  }

  if (value instanceof Date) return value;

  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }

  return null;
}

function isPublicDocument(data) {
  // Angalia fields zinazotumika mara nyingi kuonyesha public content.
  if (data.isPublic === true) return true;
  if (data.public === true) return true;
  if (data.published === true) return true;
  if (data.visibility === "public") return true;
  if (data.status === "published") return true;

  // Hatujumuishi document ikiwa haina alama ya wazi ya kuwa public.
  return false;
}

function getDocumentUrl(collection, doc) {
  const data = doc.data();

  // Njia bora: hifadhi URL kamili au relative kwenye document.
  const explicitUrl =
    data.sitemapUrl ||
    data.canonicalUrl ||
    data.url ||
    data.publicUrl ||
    data.permalink;

  if (typeof explicitUrl === "string" && explicitUrl.trim()) {
    return explicitUrl.trim();
  }

  // Kama hakuna URL, tumia route template na slug.
  const template = ROUTES[collection];
  if (!template) return null;

  const slug =
    data.slug ||
    data.seoSlug ||
    data.username ||
    data.id ||
    doc.id;

  if (!slug) return null;

  return template.replace(
    "{slug}",
    encodeURIComponent(String(slug))
  );
}

function scanHtmlFiles(directory) {
  for (const item of fs.readdirSync(directory, {
    withFileTypes: true
  })) {
    if (item.name.startsWith(".")) continue;

    const fullPath = path.join(directory, item.name);

    if (item.isDirectory()) {
      if (!IGNORE_DIRS.has(item.name)) {
        scanHtmlFiles(fullPath);
      }
      continue;
    }

    if (!item.isFile()) continue;
    if (!item.name.toLowerCase().endsWith(".html")) continue;
    if (IGNORE_FILES.has(item.name.toLowerCase())) continue;

    const html = fs.readFileSync(fullPath, "utf8");

    const noindex = html.match(
      /<meta\b(?=[^>]*name=["']robots["'])(?=[^>]*content=["'][^"']*noindex)/i
    );

    if (noindex) continue;

    const relative = path.relative(ROOT, fullPath)
      .split(path.sep)
      .map(encodeURIComponent)
      .join("/");

    const loc = relative === "index.html"
      ? `${DOMAIN}/`
      : `${DOMAIN}/${relative}`;

    const lastmod = fs.statSync(fullPath).mtime;
    addUrl(loc, lastmod);
  }
}

async function scanFirestore() {
  const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!rawCredentials) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT haijawekwa kwenye GitHub Secrets."
    );
  }

  const serviceAccount = JSON.parse(rawCredentials);

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: "let-s-study-pro-course"
  });

  const db = admin.firestore();

  for (const collection of PUBLIC_COLLECTIONS) {
    try {
      console.log(`Inasoma collection: ${collection}`);

      const snapshot = await db.collection(collection).get();

      let included = 0;

      for (const doc of snapshot.docs) {
        const data = doc.data();

        if (!isPublicDocument(data)) continue;

        const rawUrl = getDocumentUrl(collection, doc);
        if (!rawUrl) continue;

        const lastmod =
          getDate(data.updatedAt) ||
          getDate(data.updated_at) ||
          getDate(data.publishedAt) ||
          getDate(data.createdAt) ||
          doc.updateTime?.toDate() ||
          null;

        const before = urls.size;
        addUrl(rawUrl, lastmod);
        if (urls.size > before) included++;
      }

      console.log(
        `${collection}: ${snapshot.size} documents, ${included} URLs zimeongezwa.`
      );
    } catch (error) {
      console.error(
        `Imeshindwa kusoma ${collection}:`,
        error.message
      );
    }
  }
}

async function main() {
  console.log("=== LETSSTUDY PRO SITEMAP GENERATOR ===");

  scanHtmlFiles(ROOT);
  console.log(`HTML URLs: ${urls.size}`);

  await scanFirestore();

  const entries = [...urls.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([loc, lastmod]) => `
  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${xmlEscape(lastmod)}</lastmod>
  </url>`)
    .join("");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;

  fs.writeFileSync(OUTPUT, sitemap, "utf8");

  console.log("----------------------------------");
  console.log(`JUMLA YA URL: ${urls.size}`);
  console.log("sitemap.xml imetengenezwa.");
}

main().catch(error => {
  console.error("SITEMAP GENERATION FAILED:", error);
  process.exit(1);
});
