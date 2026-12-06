
export const SITE_ORIGIN = "https://letsstudy.pro";

export const SITE_NAME = "LetsStudy Pro";
export const SITE_SHORT_NAME = "LetsStudy Pro";

export const ORG_SLOGAN =
  "The Digital Ecosystem — Learn. Build. Work. Grow.";

export const SITE_LANGUAGE = "en";

export const SITE_AUTHOR = "LetsStudy Pro";

export const SITE_DESCRIPTION =
  "LetsStudy Pro is a global digital learning and growth ecosystem connecting people, knowledge, technology, businesses, and opportunities through online learning, career development, educational resources, and digital innovation.";

export const SITE_KEYWORDS = [
  "LetsStudy Pro",
  "Global Digital Learning Ecosystem",
  "Online Learning",
  "Online Courses",
  "Career Development",
  "Scholarship Opportunities",
  "Educational Resources",
  "Digital Skills",
  "Technology",
  "Business Growth",
  "Professional Development",
  "AI Tools",
  "Digital Innovation",
  "Learn Build Work Grow",
];

export const SITE_LOGO = `${SITE_ORIGIN}/logo.png`;
export const SITE_OG_IMAGE = `${SITE_ORIGIN}/og-image.png`;

export const CONTACT_EMAIL = "support@letsstudy.pro";
export const CONTACT_PHONE = null;

// Global platform: do not publish an invented physical address.
export const GEO_REGION = null;
export const GEO_PLACENAME = null;
export const GEO_POSITION = null;

// Add actual verification codes when available.
export const GOOGLE_SITE_VERIFICATION = null;
export const BING_SITE_VERIFICATION = null;

export const SOCIAL_PROFILES = [
  "https://www.linkedin.com/company/lets-study-pro-4a2bab393/",
  "https://www.instagram.com/letstudyworld2026/",
  "https://www.youtube.com/@LetsStudyPro-p9w",
  "https://www.tiktok.com/@letsstudy.pro",
  "https://www.pinterest.com/letstudypro/",
  "https://t.me/learnixqacademy",
  "https://www.threads.net/@letstudy2026",
];

// Leave null until a real searchable URL and query parameter are confirmed.
export const SEARCH_ACTION_URL = null;

/*
 * IMPORTANT:
 * These paths are examples based on the known LetsStudy Pro pages.
 * Change them to match the actual URLs in your React Router.
 */
export const ROUTE_SEO = {
  "/": {
    title: "LetsStudy Pro - Global Digital Learning & Growth Ecosystem",
    description: SITE_DESCRIPTION,
    keywords: SITE_KEYWORDS,
    breadcrumb: "Home",
  },

  "/about": {
    title: "About Us | LetsStudy Pro",
    description:
      "Discover LetsStudy Pro, a global digital ecosystem for learning, building, working, and growing.",
    keywords: ["About LetsStudy Pro", ...SITE_KEYWORDS],
    breadcrumb: "About",
  },

  "/courses": {
    title: "Online Courses | LetsStudy Pro",
    description:
      "Explore online courses and develop practical digital, professional, and technology skills with LetsStudy Pro.",
    keywords: ["Online Courses", "Digital Skills", "Learning", "LetsStudy Pro"],
    breadcrumb: "Courses",
  },

  "/careers": {
    title: "Career Opportunities | LetsStudy Pro",
    description:
      "Explore career opportunities, professional development resources, and ways to grow your career.",
    keywords: ["Careers", "Jobs", "Career Development", "LetsStudy Pro"],
    breadcrumb: "Careers",
  },

  "/scholarships": {
    title: "Scholarships | LetsStudy Pro",
    description:
      "Discover scholarship opportunities and educational funding information from around the world.",
    keywords: ["Scholarships", "Study Opportunities", "Education Funding"],
    breadcrumb: "Scholarships",
  },

  "/resources": {
    title: "Digital Learning Resources | LetsStudy Pro",
    description:
      "Access educational materials, digital resources, and tools that support learning and professional growth.",
    keywords: ["Learning Resources", "Educational Materials", "Digital Resources"],
    breadcrumb: "Resources",
  },

  "/videos": {
    title: "Learning Videos | LetsStudy Pro",
    description:
      "Watch educational videos and explore learning content across different subjects and skills.",
    keywords: ["Educational Videos", "Online Learning", "Video Lessons"],
    breadcrumb: "Videos",
  },

  "/teachers": {
    title: "Teachers and Educators | LetsStudy Pro",
    description:
      "Discover teaching and educational opportunities within the LetsStudy Pro digital ecosystem.",
    keywords: ["Teachers", "Educators", "Teaching", "Online Education"],
    breadcrumb: "Teachers",
  },

  "/premium": {
    title: "Premium | LetsStudy Pro",
    description:
      "Explore premium features and services available through the LetsStudy Pro digital ecosystem.",
    keywords: ["Premium", "Digital Services", "LetsStudy Pro"],
    breadcrumb: "Premium",
  },

  "/search": {
    title: "Search | LetsStudy Pro",
    description:
      "Search learning content, courses, resources, and opportunities across LetsStudy Pro.",
    keywords: ["Search", "Learning Search", "LetsStudy Pro"],
    breadcrumb: "Search",
  },

  "/blog": {
    title: "Blog | LetsStudy Pro",
    description:
      "Read articles, insights, educational updates, and digital growth resources from LetsStudy Pro.",
    keywords: ["Blog", "Education Articles", "Digital Growth"],
    breadcrumb: "Blog",
  },
};

export const SITEMAP_ENTRIES = Object.entries(ROUTE_SEO).map(
  ([path, seo]) => ({
    path,
    changefreq: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : 0.8,
  })
);

export function pageLoc(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalizedPath}`;
}
