
import { Helmet } from "react-helmet-async";

export default function NotFoundSeo() {
  return (
    <Helmet prioritizeSeoTags>
      <title>Page Not Found | LetsStudy Pro</title>

      <meta
        name="description"
        content="The page you are looking for could not be found. Explore LetsStudy Pro for global digital learning, courses, career opportunities, scholarships, technology, and business growth resources."
      />

      <meta name="robots" content="noindex, nofollow" />

      <meta
        name="googlebot"
        content="noindex, nofollow"
      />

      <meta
        name="bingbot"
        content="noindex, nofollow"
      />

      <meta name="viewport" content="width=device-width, initial-scale=1" />

      <meta name="theme-color" content="#101827" />

      <meta
        property="og:title"
        content="Page Not Found | LetsStudy Pro"
      />

      <meta
        property="og:description"
        content="This page may have been moved or no longer exists. Discover learning, technology, careers, and global opportunities at LetsStudy Pro."
      />

      <meta property="og:type" content="website" />

      <meta
        property="og:site_name"
        content="LetsStudy Pro"
      />

      <meta
        property="og:url"
        content="https://letsstudy.pro/404"
      />

      <meta name="twitter:card" content="summary" />

      <meta
        name="twitter:title"
        content="Page Not Found | LetsStudy Pro"
      />

      <meta
        name="twitter:description"
        content="Explore the LetsStudy Pro global digital learning and growth ecosystem."
      />
    </Helmet>
  );
}
