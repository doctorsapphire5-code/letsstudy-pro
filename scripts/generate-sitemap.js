
import fs from "node:fs";
import path from "node:path";

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs
} from "firebase/firestore";

// ==========================================
// CONFIGURATION
// ==========================================

const DOMAIN = "https://www.letsstudy.pro";
const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "sitemap.xml");

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: "let-s-study-pro-course.firebaseapp.com",
  projectId: "let-s-study-pro-course",
  storageBucket: "let-s-study-pro-course.firebasestorage.app",
  messagingSenderId: "474928293390",
  appId: "1:474928293390:web:2bcc2aebf2351c12a9fe5f"
};

// ==========================================
// FIRESTORE COLLECTIONS
// ==========================================

const COLLECTIONS = [
  "accountPreferences",
  "activityLogs",
  "admins",
  "aiConfigs",
  "aiEmbed",
  "announcements",
  "automationIntegrations",
  "automationScheduleActivity",
  "blocks",
  "blogPosts",
  "bookmarks",
  "businessContacts",
  "businessInquiries",
  "business_ads",
  "businesses",
  "calendarEvents",
  "careers",
  "cart",
  "certificateTemplates",
  "certificates",
  "channelSubscribes",
  "channels",
  "comments",
  "community",
  "communityComments",
  "communityGroupMembers",
  "communityNotifications",
  "communityPosts",
  "communityReports",
  "communityTopics",
  "connections",
  "conservations",
  "courseFAQs",
  "courses",
  "creators",
  "enrollments",
  "features",
  "feedback",
  "follows",
  "freelancees",
  "freelancer",
  "freelancers",
  "groupCategories",
  "groupMembers",
  "groups",
  "instructorApplications",
  "lessons",
  "marketingOrders",
  "marketplace",
  "modules",
  "notifications",
  "orders",
  "partnerships",
  "payments",
  "playlists",
  "playlistsVideos",
  "postLikes",
  "postSaves",
  "posts",
  "premiumAI",
  "premiumAnalytics",
  "premiumCommunityPosts",
  "premiumCourseAnnouncements",
  "premiumCourseAssignments",
  "premiumCourseCertificates",
  "premiumCourseFAQs",
  "premiumCourseModules",
  "premiumCourseNotifications",
  "premiumCourseQuestions",
  "premiumCourseQuizzes",
  "premiumCourseResources",
  "premiumCourses",
  "premiumMembers",
  "premiumPlans",
  "profiles",
  "progress",
  "quizQuestions",
  "quizResults",
  "quizzes",
  "resources",
  "scholarships",
  "schoolsOrganizations",
  "searchIndex",
  "services",
  "smsCompaigns",
  "sponsors",
  "supportReplies",
  "supportTickets",
  "systemSettings",
  "teachers",
  "testimonials",
  "translations",
  "userSettings",
  "users",
  "videoCategories",
  "videoComment",
  "videoOrders",
  "videoReport",
  "videoSettings",
  "videoViews",
  "videolikes",
  "videos",
  "wallets",
  "whatsappCompaigns",
  "withdrawals"
];

// ==========================================
// PUBLIC ROUTES
// Hakikisha zinaendana na website halisi.
// ==========================================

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
  resources: "/resource/{slug}",
  marketplace: "/marketplace/{slug}",
  freelancers: "/freelancer/{slug}",
  freelancer: "/freelancer/{slug}",
  channels: "/channel/{slug}",
  groups: "/group/{slug}",
  teachers: "/teacher/{slug}",
  creators: "/creator/{slug}",
  premiumCourseModules: "/premium-course/module/{slug}",
  premiumCourseResources: "/premium-course/resource/{slug}",
  premiumCourseAssignments: "/premium-course/assignment/{slug}",
  premiumCourseQuizzes: "/premium-course/quiz/{slug}",
  premiumCourseCertificates: "/premium-course/certificate/{slug}",
  premiumCourseQuestions: "/premium-course/question/{slug}"
};

// Collections ambazo hazipaswi kuchapishwa.
// Tunazichunguza kwa idadi tu ikiwa Rules zinaruhusu.
const SENSITIVE_COLLECTIONS = new Set([
  "accountPreferences",
  "activityLogs",
  "admins",
  "aiConfigs",
  "automationIntegrations",
  "automationScheduleActivity",
  "bookmarks",
  "businessContacts",
  "businessInquiries",
  "calendarEvents",
  "cart",
  "channelSubscribes",
  "comments",
  "communityGroupMembers",
  "communityNotifications",
  "communityReports",
  "connections",
  "enrollments",
  "feedback",
  "follows",
  "groupMembers",
  "instructorApplications",
  "marketingOrders",
  "notifications",
  "orders",
  "payments",
  "postLikes",
  "postSaves",
  "premiumAnalytics",
  "premiumMembers",
  "progress",
  "quizResults",
  "supportReplies",
  "supportTickets",
  "userSettings",
  "users",
  "wallets",
  "withdrawals",
  "videoOrders",
  "videoReport",
  "videoViews",
  "videolikes",
  "videoComment",
  "smsCompaigns",
  "whatsappCompaigns"
]);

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

// ==========================================
// HELPERS
// ==========================================

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function addUrl(rawUrl, lastmod) {
  if (!rawUrl) return false;

  try {
    const url = new URL(rawUrl, DOMAIN);

    if (url.protocol !== "https:") return false;
    if (url.hostname !== "www.letsstudy.pro") return false;
    if (url.search || url.hash) return false;

    const date = lastmod
      ? new Date(lastmod)
      : new Date();

    const validDate = Number.isNaN(date.getTime())
      ? new Date()
      : date;

    const before = urls.size;

    urls.set(
      url.href,
      validDate.toISOString().slice(0, 10)
    );

    return urls.size > before;
  } catch {
    console.warn("Invalid URL:", rawUrl);
    return false;
  }
}

function isPublicDocument(data) {
  return (
    data.isPublic === true ||
    data.public === true ||
    data.published === true ||
    data.isPublished === true ||
    data.visibility === "public" ||
    data.status === "published"
  );
}

function getLastModified(data, document) {
  const fields = [
    data.updatedAt,
    data.updated_at,
    data.publishedAt,
    data.createdAt
  ];

  for (const value of fields) {
    if (value?.toDate) return value.toDate();

    if (typeof value === "string" || typeof value === "number") {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) return date;
    }
  }

  return document.updateTime?.toDate?.() || new Date();
}

function getDocumentUrl(name, document) {
  const data = document.data();

  const explicitUrl =
    data.sitemapUrl ||
    data.canonicalUrl ||
    data.publicUrl ||
    data.url ||
    data.permalink;

  if (typeof explicitUrl === "string" && explicitUrl.trim()) {
    return explicitUrl.trim();
  }

  const template = ROUTES[name];

  if (!template) return null;

  const slug =
    data.slug ||
    data.seoSlug ||
    data.username ||
    data.id ||
    document.id;

  return template.replace(
    "{slug}",
    encodeURIComponent(String(slug))
  );
}

// ==========================================
// SOURCE 1: GITHUB HTML FILES
// ==========================================

function scanGitHubFiles(directory) {
  for (const item of fs.readdirSync(directory, {
    withFileTypes: true
  })) {
    if (item.name.startsWith(".")) continue;

    const fullPath = path.join(directory, item.name);

    if (item.isDirectory()) {
      if (!IGNORE_DIRS.has(item.name)) {
        scanGitHubFiles(fullPath);
      }

      continue;
    }

    if (!item.isFile()) continue;

    if (!item.name.toLowerCase().endsWith(".html")) continue;

    if (IGNORE_FILES.has(item.name.toLowerCase())) continue;

    const html = fs.readFileSync(fullPath, "utf8");

    const noindex =
      /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);

    if (noindex) continue;

    const relative = path.relative(ROOT, fullPath)
      .split(path.sep)
      .map(encodeURIComponent)
      .join("/");

    const loc = relative === "index.html"
      ? `${DOMAIN}/`
      : `${DOMAIN}/${relative}`;

    addUrl(loc, fs.statSync(fullPath).mtime);
  }
}

// ==========================================
// SOURCE 2: FIREBASE COLLECTIONS
// ==========================================

async function scanFirebaseCollections() {
  if (!firebaseConfig.apiKey) {
    throw new Error("FIREBASE_API_KEY haijawekwa.");
  }

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  let totalDocuments = 0;
  let totalPublic = 0;
  let totalAdded = 0;

  for (const name of COLLECTIONS) {
    try {
      console.log(`\nCOLLECTION: ${name}`);

      const snapshot = await getDocs(
        collection(db, name)
      );

      console.log(`Documents found: ${snapshot.size}`);

      totalDocuments += snapshot.size;

      if (snapshot.empty) continue;

      // Usionyeshe field values, kwa sababu zinaweza kuwa private.
      const sample = snapshot.docs[0].data();

      console.log(
        "Available field names:",
        Object.keys(sample)
      );

      if (SENSITIVE_COLLECTIONS.has(name)) {
        console.log("SKIPPED: Sensitive collection.");
        continue;
      }

      const publicDocs = snapshot.docs.filter(doc =>
        isPublicDocument(doc.data())
      );

      console.log(
        `Public documents: ${publicDocs.length}`
      );

      totalPublic += publicDocs.length;

      let added = 0;

      for (const document of publicDocs) {
        const data = document.data();
        const url = getDocumentUrl(name, document);

        if (!url) continue;

        const lastmod = getLastModified(data, document);

        if (addUrl(url, lastmod)) {
          added++;
        }
      }

      totalAdded += added;

      console.log(`URLs added: ${added}`);

    } catch (error) {
      console.error(
        `${name} ERROR: ${error.code || ""} ${error.message}`
      );
    }
  }

  console.log("\n========== FIRESTORE SUMMARY ==========");
  console.log(`Documents found: ${totalDocuments}`);
  console.log(`Public documents: ${totalPublic}`);
  console.log(`Firestore URLs added: ${totalAdded}`);
}

// ==========================================
// MAIN
// ==========================================

async function main() {
  console.log("=== LETSSTUDY PRO TWO-SOURCE SITEMAP ===");

  // SOURCE 1
  scanGitHubFiles(ROOT);

  const githubCount = urls.size;

  console.log(`GitHub HTML URLs: ${githubCount}`);

  // SOURCE 2
  await scanFirebaseCollections();

  // GENERATE XML
  const entries = [...urls.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([loc, lastmod]) => `
  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`)
    .join("");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;

  fs.writeFileSync(OUTPUT, sitemap, "utf8");

  console.log("\n======================================");
  console.log(`GitHub URLs: ${githubCount}`);
  console.log(`TOTAL SITEMAP URLs: ${urls.size}`);
  console.log("sitemap.xml GENERATED SUCCESSFULLY");
}

main().catch(error => {
  console.error("SITEMAP GENERATION FAILED:", error);
  process.exit(1);
});
