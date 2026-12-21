
/**
 * site-seo.mjs
 * LetsStudy Pro — Central SEO Configuration
 *
 * Global Digital Learning & Growth Ecosystem
 * Learn. Build. Work. Grow.
 *
 * Used by:
 * 1. Vite SEO plugin
 * 2. React runtime SEO
 * 3. Sitemap generation
 * 4. Structured data generation
 */

// ─── Site Identity ──────────────────────────────────────────────────────────

export const SITE_ORIGIN = "https://letsstudy.pro";

export const SITE_NAME = "LetsStudy Pro";

export const SITE_SHORT_NAME = "LetsStudy Pro";

export const ORG_SLOGAN =
  "The Digital Ecosystem — Learn. Build. Work. Grow.";

export const SITE_LANGUAGE = "en";

export const SITE_AUTHOR = "LetsStudy Pro";

export const SITE_DESCRIPTION =
  "LetsStudy Pro is a Global Digital Learning & Growth Ecosystem connecting people, knowledge, technology, businesses, and opportunities through one integrated digital platform.";

// ─── Open Graph / Social Images ─────────────────────────────────────────────

export const DEFAULT_OG_IMAGE =
  `${SITE_ORIGIN}/og-image.png`;

export const OG_IMAGE_WIDTH = 1200;

export const OG_IMAGE_HEIGHT = 630;

export const SITE_LOGO_URL =
  `${SITE_ORIGIN}/logo.png`;

// ─── Global SEO Keywords ────────────────────────────────────────────────────

export const SITE_KEYWORDS = [
  "LetsStudy Pro",
  "global digital learning ecosystem",
  "digital learning platform",
  "online courses",
  "e-learning",
  "career development",
  "scholarship opportunities",
  "educational resources",
  "professional development",
  "artificial intelligence tools",
  "AI learning tools",
  "business growth",
  "digital technology",
  "entrepreneurship",
  "online education",
  "global opportunities",
  "technology and innovation",
  "Learn Build Work Grow"
];

// ─── Geographic SEO ─────────────────────────────────────────────────────────

// LetsStudy Pro is a global platform.
// Do not assign a precise physical location without a verified business address.

export const GEO_REGION = null;

export const GEO_PLACENAME = null;

export const GEO_POSITION = null;

// ─── Social Profiles ────────────────────────────────────────────────────────

export const SOCIAL_PROFILES = [
  {
    platform: "LinkedIn",
    url: "https://www.linkedin.com/company/lets-study-pro-4a2bab393/"
  },
  {
    platform: "Instagram",
    url: "https://www.instagram.com/letstudyworld2026/"
  },
  {
    platform: "YouTube",
    url: "https://www.youtube.com/@LetsStudyPro-p9w"
  },
  {
    platform: "TikTok",
    url: "https://www.tiktok.com/@letsstudy.pro"
  },
  {
    platform: "Pinterest",
    url: "https://www.pinterest.com/letstudypro/"
  },
  {
    platform: "Telegram",
    url: "https://t.me/learnixqacademy"
  },
  {
    platform: "Threads",
    url: "https://www.threads.net/@letstudy2026"
  }
];

// ─── Contact Information ────────────────────────────────────────────────────

export const CONTACT_PHONE = null;

export const CONTACT_EMAIL = "support@letsstudy.pro";

// ─── Site Verification ──────────────────────────────────────────────────────

// Add actual verification codes from the respective platforms.
// Do not use placeholder values.

export const VERIFICATION_GOOGLE = null;

export const VERIFICATION_BING = null;

export const VERIFICATION_PINTEREST = null;

// ─── Internal Search ────────────────────────────────────────────────────────

export const SEARCH_ACTION_URL = null;

// Enable only after confirming that the search page supports
// the required GET query parameter and search results behavior.

// ─── Per-Route SEO ──────────────────────────────────────────────────────────

export const ROUTE_SEO = {

  "/": {
    title: "LetsStudy Pro | Learn, Build, Work & Grow",
    description:
      "Learn new skills, discover scholarships and jobs, and build digital opportunities with LetsStudy Pro, your global learning and growth ecosystem.",
    keywords: [
      "learning and career platform",
      "global education opportunities",
      "online courses",
      "scholarships",
      "jobs and careers",
      "digital skills"
    ],
    breadcrumb: "Home"
  },

  "/about": {
    title: "About LetsStudy Pro | Our Mission and Vision",
    description:
      "Discover the mission, vision, and global ambition behind LetsStudy Pro, a digital ecosystem connecting people, knowledge, technology, businesses, and opportunities.",
    keywords: [
      "about LetsStudy Pro",
      "our mission",
      "our vision",
      "digital ecosystem"
    ],
    breadcrumb: "About"
  },

  "/courses": {
    title: "Online Courses and Digital Learning | LetsStudy Pro",
    description:
      "Explore digital learning programs, online courses, educational content, and practical skills development with LetsStudy Pro.",
    keywords: [
      "online courses",
      "digital courses",
      "online education",
      "skill development",
      "e-learning"
    ],
    breadcrumb: "Courses"
  },

  "/careers": {
    title: "Career Opportunities and Professional Growth | LetsStudy Pro",
    description:
      "Discover career opportunities, employment resources, professional development, and pathways to global career growth.",
    keywords: [
      "career opportunities",
      "jobs",
      "employment",
      "career development",
      "professional growth"
    ],
    breadcrumb: "Careers"
  },

  "/scholarships": {
    title: "Scholarships and Educational Opportunities | LetsStudy Pro",
    description:
      "Explore scholarship opportunities, educational funding information, and resources to support your academic journey.",
    keywords: [
      "scholarships",
      "international scholarships",
      "education funding",
      "scholarship opportunities"
    ],
    breadcrumb: "Scholarships"
  },

  "/resources": {
    title: "Educational and Digital Resources | LetsStudy Pro",
    description:
      "Discover educational materials, digital resources, learning documents, and useful knowledge to support personal and professional development.",
    keywords: [
      "educational resources",
      "learning materials",
      "digital resources",
      "study materials"
    ],
    breadcrumb: "Resources"
  },

  "/videos": {
    title: "Educational Videos and Learning Content | LetsStudy Pro",
    description:
      "Discover educational videos, digital learning content, and informative resources on LetsStudy Pro.",
    keywords: [
      "educational videos",
      "online learning videos",
      "digital education",
      "video learning"
    ],
    breadcrumb: "Videos"
  },

  "/teachers": {
    title: "Teachers and Educators | LetsStudy Pro",
    description:
      "Discover educational professionals, teaching resources, knowledge sharing, and opportunities for educators.",
    keywords: [
      "teachers",
      "educators",
      "teaching resources",
      "online teaching"
    ],
    breadcrumb: "Teachers"
  },

  "/premium": {
    title: "Premium Digital Learning and Services | LetsStudy Pro",
    description:
      "Explore premium learning resources and enhanced digital services available through the LetsStudy Pro ecosystem.",
    keywords: [
      "premium learning",
      "premium resources",
      "digital services",
      "online learning"
    ],
    breadcrumb: "Premium"
  },

  "/search": {
    title: "Search LetsStudy Pro | Discover Learning and Opportunities",
    description:
      "Search LetsStudy Pro to discover courses, careers, scholarships, educational resources, and digital opportunities.",
    keywords: [
      "search LetsStudy Pro",
      "find courses",
      "find scholarships",
      "discover opportunities"
    ],
    breadcrumb: "Search"
  },

  "/blog": {
    title: "Blog and Insights | LetsStudy Pro",
    description:
      "Explore educational articles, technology insights, career guidance, business knowledge, and digital growth perspectives.",
    keywords: [
      "education blog",
      "technology insights",
      "career advice",
      "business insights",
      "digital growth"
    ],
    breadcrumb: "Blog"
  }

};

// ─── Derived Home Values ────────────────────────────────────────────────────

export const HOME_TITLE = ROUTE_SEO["/"].title;

export const HOME_DESCRIPTION = ROUTE_SEO["/"].description;

export const HOME_KEYWORDS =
  ROUTE_SEO["/"].keywords ?? SITE_KEYWORDS;

// ─── Sitemap Entries ────────────────────────────────────────────────────────

// Include only verified, public, indexable URLs.
// Confirm that each URL exists and returns HTTP 200.

export const SITEMAP_ENTRIES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/courses", changefreq: "weekly", priority: "0.9" },
  { path: "/careers", changefreq: "daily", priority: "0.9" },
  { path: "/scholarships", changefreq: "daily", priority: "0.9" },
  { path: "/resources", changefreq: "weekly", priority: "0.8" },
  { path: "/videos", changefreq: "weekly", priority: "0.8" },
  { path: "/teachers", changefreq: "monthly", priority: "0.7" },
  { path: "/premium", changefreq: "monthly", priority: "0.7" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" }
];

// ─── URL Helpers ────────────────────────────────────────────────────────────

export function pageLoc(path) {
  const normalized = path.startsWith("/")
    ? path
    : `/${path}`;

  if (normalized === "/") {
    return `${SITE_ORIGIN}/`;
  }

  return `${SITE_ORIGIN}${normalized.replace(/\/+$/, "")}`;
}
