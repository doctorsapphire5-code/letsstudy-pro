
import fs from "node:fs";
import path from "node:path";

import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  DEFAULT_OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  HOME_DESCRIPTION,
  HOME_KEYWORDS,
  HOME_TITLE,
  ORG_SLOGAN,
  SEARCH_ACTION_URL,
  SITEMAP_ENTRIES,
  SITE_AUTHOR,
  SITE_KEYWORDS,
  SITE_LANGUAGE,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_ORIGIN,
  SOCIAL_PROFILES,
  VERIFICATION_BING,
  VERIFICATION_GOOGLE,
  VERIFICATION_PINTEREST,
  pageLoc,
} from "./site-seo.mjs";

// ─── Helpers ────────────────────────────────────────────────────────────────

function homeCanonical() {
  return `${SITE_ORIGIN}/`;
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeJsonLd(data) {
  return JSON.stringify(data, null, 2)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

// ─── Organization and Website Structured Data ──────────────────────────────

function buildJsonLd() {
  const organization = {
    "@type": "Organization",
    "@id": `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    url: homeCanonical(),
    description: HOME_DESCRIPTION,
    slogan: ORG_SLOGAN,
    logo: {
      "@type": "ImageObject",
      url: SITE_LOGO_URL,
    },
  };

  const sameAs = SOCIAL_PROFILES
    .map((profile) => profile.url)
    .filter(Boolean);

  if (sameAs.length > 0) {
    organization.sameAs = sameAs;
  }

  if (CONTACT_PHONE || CONTACT_EMAIL) {
    organization.contactPoint = {
      "@type": "ContactPoint",
      ...(CONTACT_PHONE && {
        telephone: CONTACT_PHONE,
      }),
      ...(CONTACT_EMAIL && {
        email: CONTACT_EMAIL,
      }),
      contactType: "customer service",
    };
  }

  const website = {
    "@type": "WebSite",
    "@id": `${SITE_ORIGIN}/#website`,
    name: SITE_NAME,
    url: homeCanonical(),
    description: HOME_DESCRIPTION,
    inLanguage: SITE_LANGUAGE,
    publisher: {
      "@id": `${SITE_ORIGIN}/#organization`,
    },
  };

  if (SEARCH_ACTION_URL) {
    website.potentialAction = {
      "@type": "SearchAction",
      target: SEARCH_ACTION_URL,
      "query-input": "required name=search_term_string",
    };
  }

  return safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      organization,
      website,
    ],
  });
}

// ─── Sitemap Generation ─────────────────────────────────────────────────────

function buildSitemapXml(lastmod) {
  const entries = SITEMAP_ENTRIES.filter((entry) => {
    return (
      entry.path &&
      entry.path.startsWith("/") &&
      !entry.path.includes("?") &&
      !entry.path.includes("#")
    );
  });

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  const seen = new Set();

  for (const entry of entries) {
    const loc = pageLoc(entry.path);

    if (seen.has(loc)) continue;

    seen.add(loc);

    lines.push("  <url>");
    lines.push(`    <loc>${xmlEscape(loc)}</loc>`);
    lines.push(`    <lastmod>${lastmod}</lastmod>`);

    if (entry.changefreq) {
      lines.push(
        `    <changefreq>${xmlEscape(entry.changefreq)}</changefreq>`
      );
    }

    if (entry.priority !== undefined) {
      const priority = Number(entry.priority);

      if (priority >= 0 && priority <= 1) {
        lines.push(`    <priority>${priority.toFixed(1)}</priority>`);
      }
    }

    lines.push("  </url>");
  }

  lines.push("</urlset>");

  return `${lines.join("\n")}\n`;
}

// ─── SEO Meta Tags ─────────────────────────────────────────────────────────

export function siteSeoPlugin() {
  return {
    name: "letsstudy-pro-site-seo",

    transformIndexHtml() {
      const jsonLd = buildJsonLd();

      const allKeywords = [
        ...new Set([
          ...SITE_KEYWORDS,
          ...HOME_KEYWORDS,
        ]),
      ];

      const tags = [
        {
          tag: "title",
          injectTo: "head",
          children: HOME_TITLE,
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "description",
            content: HOME_DESCRIPTION,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "keywords",
            content: allKeywords.join(", "),
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "author",
            content: SITE_AUTHOR,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "robots",
            content: "index, follow, max-image-preview:large",
          },
        },

        {
          tag: "link",
          injectTo: "head",
          attrs: {
            rel: "canonical",
            href: homeCanonical(),
          },
        },

        // Open Graph
        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:type",
            content: "website",
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:title",
            content: HOME_TITLE,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:description",
            content: HOME_DESCRIPTION,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:url",
            content: homeCanonical(),
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:site_name",
            content: SITE_NAME,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:image",
            content: DEFAULT_OG_IMAGE,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:image:width",
            content: String(OG_IMAGE_WIDTH),
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:image:height",
            content: String(OG_IMAGE_HEIGHT),
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:image:alt",
            content: `${SITE_NAME}: Learn. Build. Work. Grow.`,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            property: "og:locale",
            content: SITE_LANGUAGE,
          },
        },

        // Twitter
        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "twitter:card",
            content: "summary_large_image",
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "twitter:title",
            content: HOME_TITLE,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "twitter:description",
            content: HOME_DESCRIPTION,
          },
        },

        {
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "twitter:image",
            content: DEFAULT_OG_IMAGE,
          },
        },

        // PWA
        {
          tag: "link",
          injectTo: "head",
          attrs: {
            rel: "manifest",
            href: "/site.webmanifest",
          },
        },

        // JSON-LD
        {
          tag: "script",
          injectTo: "head",
          attrs: {
            type: "application/ld+json",
          },
          children: jsonLd,
        },
      ];

      // Google verification
      if (VERIFICATION_GOOGLE) {
        tags.push({
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "google-site-verification",
            content: VERIFICATION_GOOGLE,
          },
        });
      }

      // Bing verification
      if (VERIFICATION_BING) {
        tags.push({
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "msvalidate.01",
            content: VERIFICATION_BING,
          },
        });
      }

      // Pinterest verification
      if (VERIFICATION_PINTEREST) {
        tags.push({
          tag: "meta",
          injectTo: "head",
          attrs: {
            name: "p:domain_verify",
            content: VERIFICATION_PINTEREST,
          },
        });
      }

      return { tags };
    },

    // ─── Generate sitemap.xml ─────────────────────────────────────────

    writeBundle(options) {
      if (!options.dir) return;

      fs.mkdirSync(options.dir, {
        recursive: true,
      });

      const lastmod = new Date()
        .toISOString()
        .slice(0, 10);

      const sitemap = buildSitemapXml(lastmod);

      fs.writeFileSync(
        path.join(options.dir, "sitemap.xml"),
        sitemap,
        "utf8"
      );

      console.log(
        `\n[LetsStudy Pro SEO] Sitemap generated with ${SITEMAP_ENTRIES.length} configured entries.\n`
      );
    },
  };
}
