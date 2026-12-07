
import fs from "node:fs";
import path from "node:path";

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
} from "firebase/firestore";

const DOMAIN = "https://www.letsstudy.pro";
const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "sitemap.xml");

// Firebase Web configuration
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: "let-s-study-pro-course.firebaseapp.com",
  projectId: "let-s-study-pro-course",
  storageBucket: "let-s-study-pro-course.firebasestorage.app",
  messagingSenderId: "474928293390",
  appId: "1:474928293390:web:2bcc2aebf2351c12a9fe5f"
};

// Collections za maudhui ya umma.
// Ondoa collection yoyote ambayo ina taarifa binafsi.
const COLLECTIONS = [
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

// Badilisha hizi zilingane na routes halisi za website.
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

    const date = lastmod
      ? new Date(lastmod)
      : new Date();

    const validDate = Number.isNaN(date.getTime())
      ? new Date()
      : date;

    urls.set(
      url.href,
      validDate.toISOString().slice(0, 10)
    );
  } catch {
    console.warn("URL invalid:", rawUrl);
  }
}

// SOURCE 1: GitHub HTML files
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

    if (
      /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)
    ) continue;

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

// SOURCE 2: Firebase Firestore collections
async function scanFirebaseCollections() {
  if (!firebaseConfig.apiKey) {
    throw new Error("FIREBASE_API_KEY haijawekwa.");
  }

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  for (const name of COLLECTIONS) {
    try {
      console.log(`Firestore: ${name}`);

      // Inasoma documents zilizo wazi kuwa public.
      const publicQuery = query(
        collection(db, name),
        where("isPublic", "==", true)
      );

      const snapshot = await getDocs(publicQuery);

      let count = 0;

      for (const document of snapshot.docs) {
        const data = document.data();

        const explicitUrl =
          data.sitemapUrl ||
          data.canonicalUrl ||
          data.publicUrl ||
          data.url ||
          data.permalink;

        const slug =
          data.slug ||
          data.seoSlug ||
          document.id;

        const template = ROUTES[name];

        const url = explicitUrl ||
          (template
            ? template.replace(
                "{slug}",
                encodeURIComponent(String(slug))
              )
            : null);

        if (!url) continue;

        const lastmod =
          data.updatedAt?.toDate?.() ||
          data.createdAt?.toDate?.() ||
          data.publishedAt?.toDate?.() ||
          document.updateTime?.toDate?.() ||
          new Date();

        const before = urls.size;
        addUrl(url, lastmod);

        if (urls.size > before) count++;
      }

      console.log(
        `${name}: ${snapshot.size} public documents, ${count} URLs added`
      );
    } catch (error) {
      console.error(
        `Collection ${name} haijasomwa: ${error.message}`
      );
    }
  }
}

async function main() {
  console.log("=== LETSSTUDY PRO TWO-SOURCE SITEMAP ===");

  // Source 1
  scanGitHubFiles(ROOT);
  const githubCount = urls.size;

  console.log(`GitHub HTML URLs: ${githubCount}`);

  // Source 2
  await scanFirebaseCollections();
  const totalCount = urls.size;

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

  console.log("--------------------------------");
  console.log(`GitHub URLs: ${githubCount}`);
  console.log(`JUMLA YA URL: ${totalCount}`);
  console.log("Sitemap generated successfully.");
}

main().catch(error => {
  console.error("SITEMAP FAILED:", error);
  process.exit(1);
});
