
/**
 * LetsStudy Pro - Advanced Robots.txt Generator
 * Search Engine & AI Crawler Management
 */

const AI_CRAWLERS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'anthropic-ai',
  'Claude-Web',
  'Google-Extended',
  'PerplexityBot',
  'Perplexity-User',
  'YouBot',
  'Applebot-Extended',
  'CCBot',
  'cohere-ai',
  'Diffbot',
  'FacebookBot',
  'Bytespider',
  'ImagesiftBot',
  'Omgilibot',
  'Amazonbot',
  'MistralAI-User'
];

/**
 * Generate robots.txt
 *
 * @param {object} opts
 * @returns {string}
 */
export function generateRobotsTxt(opts = {}) {
  const {
    groups = [],
    sitemap,
    host,
    aiCrawlers = 'allow'
  } = opts;

  const lines = [];

  // Default public crawler access
  if (!groups.some(g => g.userAgent === '*')) {
    lines.push('User-agent: *');
    lines.push('Allow: /');
    lines.push('');
  }

  // Custom crawler groups
  for (const group of groups) {
    const agents = Array.isArray(group.userAgent)
      ? group.userAgent
      : [group.userAgent];

    for (const agent of agents) {
      if (agent) lines.push(`User-agent: ${agent}`);
    }

    for (const path of group.allow || []) {
      lines.push(`Allow: ${path}`);
    }

    for (const path of group.disallow || []) {
      lines.push(`Disallow: ${path}`);
    }

    if (
      Number.isFinite(group.crawlDelay) &&
      group.crawlDelay > 0
    ) {
      lines.push(`Crawl-delay: ${group.crawlDelay}`);
    }

    lines.push('');
  }

  // AI crawler policy
  if (!['allow', 'disallow', 'sitemap-only'].includes(aiCrawlers)) {
    throw new Error('Invalid AI crawler policy');
  }

  lines.push('# AI crawlers');

  for (const bot of AI_CRAWLERS) {
    lines.push(`User-agent: ${bot}`);

    if (aiCrawlers === 'allow') {
      lines.push('Allow: /');
    } else {
      lines.push('Disallow: /');
    }

    lines.push('');
  }

  // Sitemap declarations
  const sitemaps = sitemap
    ? Array.isArray(sitemap)
      ? sitemap
      : [sitemap]
    : [];

  for (const url of sitemaps) {
    if (!isValidUrl(url)) {
      throw new Error(`Invalid sitemap URL: ${url}`);
    }

    lines.push(`Sitemap: ${url}`);
  }

  if (host) {
    lines.push(`Host: ${host}`);
  }

  return lines.join('\n').trim() + '\n';
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}
