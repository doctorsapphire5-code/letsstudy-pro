
# Contributing to @mystoq/seo-toolkit

Thank you for your interest in contributing!

@mystoq/seo-toolkit is a lightweight, zero-dependency, ESM-first SEO toolkit designed to help developers implement modern technical SEO standards.

We welcome bug reports, improvements, documentation updates, and standards-based contributions.

## Project Scope

### In Scope

Contributions should focus on:

- XML sitemaps and sitemap indexes
- Image sitemaps
- robots.txt generation
- AI crawler awareness
- hreflang and international SEO
- OpenGraph and Twitter Cards
- Schema.org structured data
- llms.txt and AI discoverability
- URL validation and normalization
- SEO testing and validation
- Performance, security, and reliability improvements

### Out of Scope

The following should be developed as separate projects or packages:

- Visual SEO management dashboards
- Website crawling and scraping platforms
- Framework-specific integrations
- Website hosting services
- Full analytics platforms
- Unrelated application features

Framework integrations may be developed separately, for example:

- @mystoq/seo-toolkit-react
- @mystoq/seo-toolkit-vue

## Technology Principles

This project follows these principles:

- Zero runtime dependencies
- Native JavaScript ES Modules (ESM)
- Node.js compatibility
- Lightweight implementation
- Standards-based SEO
- Clear documentation
- Secure XML and JSON-LD generation
- Automated testing

Avoid adding dependencies unless there is a strong technical reason.

## Development Setup

Clone the repository:

```bash
git clone https://github.com/doctorsapphire5-code/letsstudy-pro.git
cd letsstudy-pro
```

Install development dependencies:

```bash
npm install
```

Run smoke tests:

```bash
node --test test/smoke.test.js
```

Run all tests:

```bash
node --test
```

No build step is required for the core ESM source modules unless the project introduces one in the future.

## Project Structure

```text
src/
  index.js
  utils.js
  sitemap.js
  robots.js
  llmstxt.js
  schema.js
  og.js
  hreflang.js

bin/
  cli.js

test/
  smoke.test.js
```

## Coding Standards

All contributions must:

1. Follow the existing JavaScript style.
2. Use ES Module imports and exports.
3. Include JSDoc for new public functions.
4. Validate user-provided URLs and input values.
5. Escape XML and safely serialize JSON-LD.
6. Avoid unnecessary runtime dependencies.
7. Include tests for new functionality.
8. Preserve backward compatibility where practical.

## Testing Requirements

Every new feature or bug fix should include relevant tests.

Before submitting a pull request, run:

```bash
node --test
```

Also verify the package contents:

```bash
npm pack --dry-run
```

All tests should pass before a contribution is merged.

## SEO Standards

Contributions should follow relevant technical standards and documentation:

- Sitemaps Protocol: https://www.sitemaps.org/protocol.html
- Google Search Central: https://developers.google.com/search/docs
- Robots Exclusion Protocol: https://www.rfc-editor.org/rfc/rfc9309
- Schema.org: https://schema.org/
- OpenGraph Protocol: https://ogp.me/
- IETF Language Tags: https://www.rfc-editor.org/rfc/rfc5646

Do not introduce unsupported claims about search engine indexing or ranking.

## Pull Request Process

1. Check existing issues before starting.
2. Open an issue for significant changes.
3. Create a focused branch.
4. Make your changes.
5. Add or update tests.
6. Run the test suite.
7. Update README.md when public APIs change.
8. Submit a pull request describing your changes.

Keep pull requests focused on one main concern.

## Security

Never commit:

- API keys
- Firebase tokens
- Passwords
- Private credentials
- Environment files containing secrets

Report security vulnerabilities privately to the repository maintainer rather than publishing sensitive exploit details.

## License

By contributing to this project, you agree that your contributions will be distributed under the project's MIT License.
