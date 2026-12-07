
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
} from "firebase/firestore";

// ======================================
// PATHS
// ======================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_FILE = path.join(ROOT_DIR, "sitemap.xml");

const SITE_URL = "https://www.letsstudy.pro";

// ======================================
// FIREBASE CONFIG
// ======================================

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: "let-s-study-pro-course.firebaseapp.com",
  projectId: "let-s-study-pro-course",
  storageBucket: "let-s-study-pro-course.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.FIREBASE_APP_ID || ""
};

// ======================================
// PUBLIC COLLECTIONS AND ID ROUTES
// ======================================

const COLLECTIONS = {
  courses: "course",
  premiumCourses: "premium-course",
  lessons: "lesson",
  resources: "resource",
  blogPosts: "blog",
  services: "service",
  scholarships: "scholarship",
  videos: "video",
  posts: "post",
  communityPosts: "community-post",
  premiumCommunityPosts: "premium-community-post",
  businesses: "business",
  careers: "career",
  playlists: "playlist",
  channels: "channel",
  groups: "group",
  freelancers: "freelancer",
  freelancer: "freelancer",
  marketplace: "marketplace",
  teachers: "teacher",
  creators: "creator",
  testimonials: "testimonial",
  announcements: "announcement",
  courseFAQs: "course-faq",
  premiumCourseFAQs: "premium-course-faq",
  premiumCourseResources: "premium-course-resource",
  premiumCourseAssignments: "premium-course-assignment",
  premiumCourseQuizzes: "premium-course-quiz",
  premiumCourseCertificates: "premium-course-certificate",
  premiumCourseQuestions: "premium-course-question",
  premiumCourseAnnouncements: "premium-course-announcement",
  schoolsOrganizations: "school",
  partnerships: "partnership",
  sponsors: "sponsor",
  certificateTemplates: "certificate-template",
  features: "feature",
  groupCategories: "group-category",
  videoCategories: "video-category",
  communityTopics: "community-topic"
};

// ======================================
// PUBLIC DOCUMENT CHECK
// ======================================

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

// ======================================
// ID URL GENERATOR
// ======================================

function getDocumentUrl(collectionName, documentId) {
  const route = COLLECTIONS[collectionName];

  if (!route || !documentId) return null;

  return `${SITE_URL}/${route}/${encodeURIComponent(documentId)}`;
}

// ======================================
// XML ESCAPE
// ======================================

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// ======================================
// STATIC HTML SCANNER
// ======================================

const IGNORE_DIRS = new Set([
  ".git",
  ".github",
  "node_modules",
  "scripts",
  "functions",
  "dist",
  "build",
  ".firebase"
]);

const IGNORE_FILES = new Set([
  "404.html",
  "500.html",
  "sitemap.xml",
  "robots.txt"
]);

function scanHtmlFiles() {
  const urls = new Set();

  function walk(directory) {
    let entries;

    try {
      entries = fs.readdirSync(directory, {
        withFileTypes: true
      });
    } catch (error) {
      console.log("Cannot scan:", directory);
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name)) continue;
        walk(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;
      if (!entry.name.toLowerCase().endsWith(".html")) continue;
      if (IGNORE_FILES.has(entry.name)) continue;

      const relativePath = path.relative(ROOT_DIR, fullPath)
        .split(path.sep)
        .map(encodeURIComponent)
        .join("/");

      urls.add(`${SITE_URL}/${relativePath}`);
    }
  }

  walk(ROOT_DIR);

  console.log("GitHub HTML URLs:", urls.size);

  return urls;
}

// ======================================
// FIRESTORE SCANNER
// ======================================

async function scanFirestore() {
  const urls = new Set();

  if (!firebaseConfig.apiKey) {
    console.error("FIREBASE_API_KEY haijawekwa.");
    return urls;
  }

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  for (const collectionName of Object.keys(COLLECTIONS)) {
    console.log(`\nCOLLECTION: ${collectionName}`);

    try {
      const publicQuery = query(
        collection(db, collectionName),
        where("isPublic", "==", true)
      );

      const snapshot = await getDocs(publicQuery);

      console.log("Documents found:", snapshot.size);

      for (const documentSnapshot of snapshot.docs) {
        const data = documentSnapshot.data();

        if (!isPublicDocument(data)) continue;

        const url = getDocumentUrl(
          collectionName,
          documentSnapshot.id
        );

        if (url) {
          urls.add(url);
          console.log("Added:", url);
        }
      }
    } catch (error) {
      console.error(
        `Error in ${collectionName}:`,
        error.code || error.message
      );
    }
  }

  console.log("\nFirestore URLs:", urls.size);

  return urls;
}

// ======================================
// GENERATE XML
// ======================================

function generateXml(urls) {
  const today = new Date().toISOString().split("T")[0];

  const entries = [...urls]
    .filter(Boolean)
    .sort()
    .map(url => `
  <url>
    <loc>${escapeXml(url)}</loc>
    <lastmod>${today}</lastmod>
  </url>`)
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

// ======================================
// MAIN
// ======================================

async function main() {
  console.log("================================");
  console.log("LETSSTUDY PRO SITEMAP GENERATOR");
  console.log("================================");

  const allUrls = new Set();

  const htmlUrls = scanHtmlFiles();

  for (const url of htmlUrls) {
    allUrls.add(url);
  }

  const firestoreUrls = await scanFirestore();

  for (const url of firestoreUrls) {
    allUrls.add(url);
  }

  const xml = generateXml(allUrls);

  fs.writeFileSync(OUTPUT_FILE, xml, "utf8");

  console.log("\n================================");
  console.log("SITEMAP COMPLETE");
  console.log("================================");
  console.log("HTML URLs:", htmlUrls.size);
  console.log("Firestore URLs:", firestoreUrls.size);
  console.log("TOTAL URLS:", allUrls.size);
  console.log("Saved:", OUTPUT_FILE);
}

main().catch(error => {
  console.error("SITEMAP GENERATION FAILED:", error);
  process.exit(1);
});
