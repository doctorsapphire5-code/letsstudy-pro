
/**
 * LetsStudy Pro SEO Toolkit
 * Smoke tests
 *
 * Run:
 * node --test test/smoke.test.js
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  generateLlmsTxt,
  generateSitemap,
  generateSitemapIndex,
  generateImageSitemap,
  generateRobotsTxt,
  schemaOrganization,
  schemaFAQPage,
  generateOgTags,
  generateHreflangTags,
  validateHreflang,
  escapeXml,
  validateUrl,
  normalizeUrl,
  isoDate
} from "../src/index.js";

// --------------------------------------
// UTILS
// --------------------------------------

test("utils: escapes XML characters", () => {
  assert.equal(
    escapeXml("<test & value>"),
    "&lt;test &amp; value&gt;"
  );
});

test("utils: validates HTTP and HTTPS URLs", () => {
  assert.equal(validateUrl("https://test.com"), true);
  assert.equal(validateUrl("http://test.com"), true);
  assert.equal(validateUrl("javascript:alert(1)"), false);
  assert.equal(validateUrl("invalid-url"), false);
});

test("utils: normalizes URLs", () => {
  assert.equal(
    normalizeUrl("https://test.com/page/#section"),
    "https://test.com/page"
  );
});

test("utils: formats ISO date", () => {
  assert.equal(
    isoDate("2026-05-28"),
    "2026-05-28"
  );
});

// --------------------------------------
// LLMS.TXT
// --------------------------------------

test("llms.txt: basic generation", () => {
  const out = generateLlmsTxt({
    title: "Test",
    summary: "A test site.",
    sections: [
      {
        title: "Docs",
        links: [
          {
            text: "Home",
            url: "https://test.com"
          }
        ]
      }
    ]
  });

  assert.match(out, /^# Test/);
  assert.match(out, /> A test site\./);
  assert.match(out, /## Docs/);
  assert.match(out, /\[Home\]\(https:\/\/test\.com\)/);
});

test("llms.txt: requires title and summary", () => {
  assert.throws(
    () => generateLlmsTxt({}),
    /title is required/
  );

  assert.throws(
    () => generateLlmsTxt({ title: "x" }),
    /summary is required/
  );
});

// --------------------------------------
// SITEMAP
// --------------------------------------

test("sitemap: generates XML", () => {
  const xml = generateSitemap([
    {
      loc: "https://test.com/",
      lastmod: "2026-05-28",
      changefreq: "daily",
      priority: 1.0
    }
  ]);

  assert.match(xml, /^<\?xml version="1\.0"/);
  assert.match(xml, /<loc>https:\/\/test\.com\/<\/loc>/);
  assert.match(xml, /<priority>1\.0<\/priority>/);
});

test("sitemap: filters invalid URLs", () => {
  const xml = generateSitemap([
    { loc: "not-a-url" },
    { loc: "https://valid.com" }
  ]);

  assert.match(xml, /<loc>https:\/\/valid\.com<\/loc>/);
  assert.doesNotMatch(xml, /not-a-url/);
});

test("sitemap: escapes XML values", () => {
  const xml = generateSitemap([
    {
      loc: "https://test.com",
      alternates: [
        {
          hreflang: "en",
          href: "https://test.com/en?a=1&b=2"
        }
      ]
    }
  ]);

  assert.match(xml, /&amp;/);
});

test("sitemap index: generates sitemap references", () => {
  const xml = generateSitemapIndex([
    {
      loc: "https://test.com/sitemap-pages.xml",
      lastmod: "2026-05-28"
    }
  ]);

  assert.match(xml, /<sitemapindex/);
  assert.match(xml, /sitemap-pages\.xml/);
});

test("image sitemap: generates image references", () => {
  const xml = generateImageSitemap([
    {
      loc: "https://test.com/article",
      images: [
        {
          loc: "https://test.com/images/photo.jpg",
          title: "Test image",
          caption: "A sample image"
        }
      ]
    }
  ]);

  assert.match(xml, /<image:image>/);
  assert.match(xml, /photo\.jpg/);
  assert.match(xml, /Test image/);
});

// --------------------------------------
// ROBOTS.TXT
// --------------------------------------

test("robots.txt: AI crawler rules", () => {
  const txt = generateRobotsTxt({
    groups: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: ["/private/"]
      }
    ],
    aiCrawlers: "allow",
    sitemap: "https://test.com/sitemap.xml"
  });

  assert.match(txt, /User-agent: \*/);
  assert.match(txt, /User-agent: GPTBot/);
  assert.match(txt, /User-agent: ClaudeBot/);
  assert.match(
    txt,
    /Sitemap: https:\/\/test\.com\/sitemap\.xml/
  );
});

// --------------------------------------
// SCHEMA.ORG
// --------------------------------------

test("schema.org: organization", () => {
  const schema = schemaOrganization({
    name: "Acme",
    url: "https://acme.com",
    logo: "https://acme.com/logo.png"
  });

  assert.equal(schema["@type"], "Organization");
  assert.equal(schema.name, "Acme");
  assert.equal(schema.url, "https://acme.com");
});

test("schema.org: FAQPage", () => {
  const schema = schemaFAQPage([
    {
      question: "Q1?",
      answer: "A1."
    },
    {
      question: "Q2?",
      answer: "A2."
    }
  ]);

  assert.equal(schema["@type"], "FAQPage");
  assert.equal(schema.mainEntity.length, 2);
  assert.equal(
    schema.mainEntity[0].acceptedAnswer.text,
    "A1."
  );
});

// --------------------------------------
// OPENGRAPH
// --------------------------------------

test("OpenGraph: generates tags", () => {
  const out = generateOgTags({
    title: "Title",
    description: "Desc",
    url: "https://test.com",
    image: "https://test.com/og.png"
  });

  assert.match(out, /property="og:title" content="Title"/);
  assert.match(
    out,
    /property="og:image" content="https:\/\/test\.com\/og\.png"/
  );
});

// --------------------------------------
// HREFLANG
// --------------------------------------

test("hreflang: generates language tags", () => {
  const pairs = [
    {
      hreflang: "en",
      href: "https://test.com/en"
    },
    {
      hreflang: "ar",
      href: "https://test.com/ar"
    },
    {
      hreflang: "x-default",
      href: "https://test.com/en"
    }
  ];

  const tags = generateHreflangTags(pairs);

  assert.match(tags, /hreflang="en"/);
  assert.match(tags, /hreflang="ar"/);
  assert.match(tags, /hreflang="x-default"/);
});

test("hreflang: warns when x-default is missing", () => {
  const result = validateHreflang([
    {
      hreflang: "en",
      href: "https://test.com/en"
    },
    {
      hreflang: "ar",
      href: "https://test.com/ar"
    }
  ]);

  assert.ok(
    result.warnings.some(w => w.includes("x-default"))
  );
});
