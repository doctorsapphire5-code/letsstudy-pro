
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

import {
  DEFAULT_OG_IMAGE,
  ROUTE_SEO,
  SITE_AUTHOR,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_LANGUAGE,
} from "@/seo/config";

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

function pageUrl(pathname) {
  return pathname === "/"
    ? `${SITE_ORIGIN}/`
    : `${SITE_ORIGIN}${pathname}`;
}

export default function RouteSeo() {
  const { pathname } = useLocation();

  const pathKey = normalizePath(pathname);
  const seo = ROUTE_SEO[pathKey] ?? ROUTE_SEO["/"];

  const url = pageUrl(pathKey);

  const routeKeywords = seo.keywords ?? [];

  const allKeywords = [
    ...new Set([
      ...SITE_KEYWORDS,
      ...routeKeywords,
    ]),
  ];

  const title = seo.title || `${SITE_NAME} | Learn. Build. Work. Grow.`;

  const description =
    seo.description ||
    "Explore global digital learning, technology, career opportunities, educational resources, and business growth with LetsStudy Pro.";

  const breadcrumbName =
    seo.breadcrumb || title.split("|")[0].trim();

  const webPageJsonLd = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    name: title,
    description,
    url,
    inLanguage: SITE_LANGUAGE,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
    },
    ...(allKeywords.length > 0 && {
      keywords: allKeywords.join(", "),
    }),
  };

  const graph = [webPageJsonLd];

  if (pathKey !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_ORIGIN}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: breadcrumbName,
          item: url,
        },
      ],
    });
  }

  const linkedData = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <Helmet prioritizeSeoTags>
      {/* Core SEO */}
      <title>{title}</title>

      <meta
        name="description"
        content={description}
      />

      <meta
        name="keywords"
        content={allKeywords.join(", ")}
      />

      <meta
        name="author"
        content={SITE_AUTHOR}
      />

      <meta
        name="robots"
        content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
      />

      <link
        rel="canonical"
        href={url}
      />

      <meta
        name="viewport"
        content="width=device-width, initial-scale=1"
      />

      <meta
        name="theme-color"
        content="#101827"
      />

      {/* Language */}
      <meta
        httpEquiv="content-language"
        content={SITE_LANGUAGE}
      />

      {/* Open Graph */}
      <meta property="og:type" content="website" />

      <meta
        property="og:site_name"
        content={SITE_NAME}
      />

      <meta
        property="og:title"
        content={title}
      />

      <meta
        property="og:description"
        content={description}
      />

      <meta
        property="og:url"
        content={url}
      />

      <meta
        property="og:image"
        content={DEFAULT_OG_IMAGE}
      />

      <meta
        property="og:image:alt"
        content={`${SITE_NAME} - Global Digital Learning & Growth Ecosystem`}
      />

      <meta
        property="og:locale"
        content={SITE_LANGUAGE}
      />

      {/* Twitter / X */}
      <meta
        name="twitter:card"
        content="summary_large_image"
      />

      <meta
        name="twitter:title"
        content={title}
      />

      <meta
        name="twitter:description"
        content={description}
      />

      <meta
        name="twitter:image"
        content={DEFAULT_OG_IMAGE}
      />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(linkedData)}
      </script>
    </Helmet>
  );
}
