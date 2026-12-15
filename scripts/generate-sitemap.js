
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ======================================
// PATHS
// ======================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_FILE = path.join(ROOT_DIR, "sitemap.xml");

const SITE_URL = "https://letsstudy.pro";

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

// Only add verified public landing pages; private/admin HTML files must not
// enter the sitemap just because they exist in the repository.
const PUBLIC_PAGES = [
  "index.html",
  "about.html",
  "courses.html",
  "resources.html",
  "scholarships.html",
  "careers.html",
  "services.html",
  "skills.html",
  "videos.html",
  "teachers.html",
  "school-organization.html",
  "blog.html",
  "trending.html",
  "event.html",
  "sponsors.html",
  "ads.html",
  "community.html",
  "groups.html",
  "channels.html",
  "support.html",
  "how-it-works.html",
  "features.html",
  "solutions.html",
  "testimonials.html",
  "statistics.html",
  "contact.html",
  "security.html",
  "legal.html",
  "cookies.html",
  "copyright.html",
  "acceptable-use.html",
  "ai-tools.html",
  "ai-how-it-works.html",
  "ai-emerging-technology.html",
  "investment.html",
  "e-commerce.html"
];

function scanHtmlFiles() {
  const urls = new Set();

  for (const page of PUBLIC_PAGES) {
    const fullPath = path.join(ROOT_DIR, page);
    if (!fs.existsSync(fullPath)) {
      console.warn("Skipping missing public sitemap page:", page);
      continue;
    }

    const html = fs.readFileSync(fullPath, "utf8");
    const robotsTag = html.match(
      /<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/i
    )?.[0];
    const robots = robotsTag?.match(
      /\bcontent=["']([^"']*)/i
    )?.[1];

    if (robots && /\bnoindex\b/i.test(robots)) continue;

    const relativePath = page === "index.html" ? "" : page;
    const url = new URL(relativePath, `${SITE_URL}/`);
    const canonicalTag = html.match(
      /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i
    )?.[0];
    const canonical = canonicalTag?.match(
      /\bhref=["']([^"']*)/i
    )?.[1];

    if (canonical) {
      let canonicalUrl;

      try {
        canonicalUrl = new URL(canonical, `${SITE_URL}/`);
      } catch {
        console.warn("Skipping page with invalid canonical URL:", page);
        continue;
      }

      if (
        canonicalUrl.origin !== SITE_URL ||
        canonicalUrl.pathname !== url.pathname
      ) {
        console.warn("Skipping non-canonical sitemap page:", page);
        continue;
      }
    }

    urls.add(url.href);
  }

  console.log("Public HTML URLs:", urls.size);

  return urls;
}

// ======================================
// FIRESTORE SCANNER
// ======================================

async function scanFirestore() {
  const urls = new Set();

  if (!firebaseConfig.apiKey) {
    console.log("FIREBASE_API_KEY is not configured; skipping Firestore URLs.");
    return urls;
  }

  const { initializeApp } = await import("firebase/app");
  const {
    getFirestore,
    collection,
    getDocs,
    query,
    where
  } = await import("firebase/firestore");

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
