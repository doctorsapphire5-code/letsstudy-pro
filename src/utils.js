
/**
 * LetsStudy Pro SEO Toolkit
 * Internal utility functions.
 */

 /**
  * Escape special XML characters.
  * @param {unknown} value
  * @returns {string}
  */
export function escapeXml(value) {
  if (value === null || value === undefined) return "";

  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Validate HTTP or HTTPS URLs.
 * @param {string} url
 * @returns {boolean}
 */
export function validateUrl(url) {
  if (typeof url !== "string" || !url.trim()) return false;

  try {
    const parsed = new URL(url.trim());

    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      Boolean(parsed.hostname) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

/**
 * Normalize a valid URL.
 * Removes hash fragments and unnecessary trailing slashes.
 *
 * @param {string} url
 * @returns {string}
 */
export function normalizeUrl(url) {
  if (!validateUrl(url)) {
    throw new Error(`Invalid URL: ${url}`);
  }

  const parsed = new URL(url.trim());

  parsed.hash = "";

  if (parsed.pathname !== "/") {
    parsed.pathname = parsed.pathname.replace(/\/+$/, "");
  }

  return parsed.toString();
}

/**
 * Convert a date into YYYY-MM-DD format.
 *
 * @param {string|Date|number} value
 * @returns {string}
 */
export function isoDate(value) {
  const date = value instanceof Date
    ? value
    : new Date(value ?? Date.now());

  if (Number.isNaN(date.getTime())) {
    throw new TypeError("Invalid date supplied to isoDate().");
  }

  return date.toISOString().split("T")[0];
}

/**
 * Remove undefined and null values recursively.
 *
 * @param {unknown} value
 * @returns {unknown}
 */
export function stripEmpty(value) {
  if (Array.isArray(value)) {
    return value
      .filter(item => item !== undefined && item !== null)
      .map(stripEmpty);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined && item !== null)
        .map(([key, item]) => [key, stripEmpty(item)])
    );
  }

  return value;
}

/**
 * Create a safe JSON-LD string.
 *
 * @param {object} data
 * @returns {string}
 */
export function safeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
