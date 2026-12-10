# SEO Toolkit (seokit.netlify.app)

SEO Toolkit is a reference desk of 15 technical SEO tools for site owners, bloggers and SEO freelancers: preview how a link looks in WhatsApp and Google, build and check hreflang, write valid JSON-LD, test robots.txt and sitemaps, map redirects and estimate AdSense income. Every tool works on what you paste or open in the browser, so client pages and data never go to a third-party server. This README is the build prompt: an AI agent given only this file must be able to finish the site to the standard described here.

## 1. Project at a glance

| Item | Value |
|---|---|
| Folder | `.` (repo root) |
| Live URL | https://seokit.netlify.app |
| Category | C. Developer & Data |
| Sister projects | CSV Toolkit (csvbench.netlify.app), JSON & Data Converter (jsonbench.netlify.app), Developer Code Converters (toolvanta-codeconvert.netlify.app), Developer and Text Utilities (toolvanta-devutils.netlify.app) |
| Local dev port | 4199 (`npm run dev`, `next dev -p 4199`) |
| Tools ready | 4 of 15: Hreflang tag generator, Title/description pixel-length checker, Schema.org JSON-LD generator, Meta tag preview |
| Audience 1: site owners | Owners of small business sites (a clinic in Rawalpindi, a tuition academy in Lahore, a Shopify-style store) who want their pages to look right in Google and in WhatsApp shares, without paying for an SEO suite |
| Audience 2: bloggers and publishers | People running content sites on WordPress, Blogger or Next.js who apply for AdSense, need a valid `ads.txt`, and want titles that are not cut off |
| Audience 3: SEO freelancers | Freelancers on marketplaces doing technical audits for overseas clients, who need quick checks for hreflang, canonicals, schema and redirects and clean exports to put in a report |
| Audience 4: developers shipping multilingual sites | Developers adding `ur`, `ar` or `en-GB` versions who need correct hreflang sets and sitemaps the first time |
| One-line promise | The technical SEO checks you need before you publish, with the rule and its source shown beside every result |

## 2. Prompt for the AI agent

You are building SEO Toolkit at seokit.netlify.app, a Next.js static-export site in the monorepo folder `.` (repo root). It has 15 tools. Four are finished (Hreflang tag generator, Title/description pixel-length checker, Schema.org JSON-LD generator, Meta tag preview); keep every feature they have. The other 11 are specified in section 3. Your goal is a toolkit that a careful SEO freelancer trusts more than the big suites for these specific checks, because every result says which rule it applied and where that rule comes from.

The users are about to publish or are auditing a client site. They need to know: will this title be cut off, will the WhatsApp preview show an image, does every language version link back, is this schema valid, will this robots.txt block the shop, which old URLs need redirects. They paste HTML, a sitemap, a CSV export or a robots.txt; they want issues ranked by severity with a fix for each, and an export they can send to a client.

The standard to beat is the free SEO checker site that asks for a URL, runs a server-side crawl, shows a score out of 100 with vague advice ("improve your meta tags"), limits you to three checks a day and asks for an email. Beat it with precise, explainable checks, no score theatre, honest limits, and exports.

Hard constraints:

- Browser only. No server, no crawler, no proxy, no database, no paid API. Browsers cannot fetch other sites' HTML because of CORS, so tools work on pasted HTML, a bookmarklet that copies the current page's head, opened files and folders (File System Access API with a file input fallback), sitemaps and CSV exports. Say this openly on each tool; never fake a "crawl".
- Next.js `output: "export"`. Page files are server components rendering H1, intro, steps, explainer, FAQ and JSON-LD at build time; tools are client islands; parsing of large files happens in Web Workers.
- English plus 10 locales (`es`, `pt`, `fr`, `de`, `ru`, `ar`, `ur`, `hi`, `id`, `zh`), per section 6.
- The identity in section 5: Lexend headings, Mulish body, brand `#C026D3` magenta with ink navy, the reference layout and citation chips. Replace the current default fonts and the `#7beaaa` accent.
- The SEO in sections 7 and 8. This site must itself pass every check it offers.
- The quality bar in section 9: every rule has a test and a dated source.

Order of work:

1. Apply the identity and the reference layout, then move the four finished tools into it with their features and `localStorage` data intact.
2. Build a shared `lib/rules/` registry: each rule has an id, severity, message, fix text, source URL and "last checked" date, used by every checker.
3. Build the coming-soon tools in the build order at the end of section 3, each marked `ready: true` only when tested and documented.
4. Add locales, SEO and the bundle check, then Lighthouse.
5. Tick every box in section 10.

## 3. Tools and features

| # | Tool | Route | Status | Priority |
|---|---|---|---|---|
| 1 | WhatsApp link preview checker | `/` | Coming soon | P1 |
| 2 | Hreflang tag generator | `/hreflang-tag-generator/` | Finished | P1 (upgrade) |
| 3 | Hreflang validator | `/hreflang-validator/` | Coming soon | P2 |
| 4 | Canonical tag checker | `/canonical-tag-checker/` | Coming soon | P2 |
| 5 | Internal link map | `/internal-link-map/` | Coming soon | P3 |
| 6 | Title/description pixel-length checker | `/title-description-pixel-length-checker/` | Finished | P1 (upgrade) |
| 7 | Image alt text audit | `/image-alt-text-audit/` | Coming soon | P2 |
| 8 | Broken link checker | `/broken-link-checker/` | Coming soon | P2 |
| 9 | Redirect map builder | `/redirect-map-builder/` | Coming soon | P1 |
| 10 | FAQ schema generator | `/faq-schema-generator/` | Coming soon | P1 |
| 11 | ads.txt generator and validator | `/ads-txt-generator-and-validator/` | Coming soon | P1 |
| 12 | Schema.org JSON-LD generator | `/schema-org-json-ld-generator/` | Finished | P1 (upgrade) |
| 13 | Meta tag preview | `/meta-tag-preview/` | Finished | P1 (upgrade) |
| 14 | robots.txt and sitemap validator | `/robots-txt-and-sitemap-validator/` | Coming soon | P1 |
| 15 | AdSense revenue estimator | `/adsense-revenue-estimator/` | Coming soon | P2 |

Shared rules for every coming-soon tool, so each spec only lists what differs:

- **Inputs that replace fetching:** paste HTML (full page or `<head>`), the "Copy head" bookmarklet already built for Meta tag preview, open one or many `.html` files, or open a folder (a static export such as `out/` or a saved site) with the File System Access API, falling back to `<input type="file" webkitdirectory>`.
- **Issue format:** every finding has a severity (Error, Warning, Notice), a plain message, a fix, the affected URL or line, and a citation chip linking to its source rule (section 5).
- **Exports:** CSV of issues, a Markdown summary for client reports, and Print (A4, with the site's logo removed and the client's domain at the top).
- **Storage:** options and the last small input (up to 200 KB) in `localStorage` under `seokit:<tool-slug>`, cleared by Reset. Opened files and folders are never saved.
- **Privacy note pattern:** "Everything you paste or open is read in this browser tab. Nothing is fetched from your site and nothing is uploaded."

### 3.1 WhatsApp link preview checker (`/`)

The home tool. Shows how a link will look when shared in WhatsApp, and why the image or title might not appear.

- **Default flow:** a sample head for a Lahore bakery's product page is loaded; the preview shows a WhatsApp chat bubble with the image, title, description and domain, in light and dark chat themes, plus a checklist: 6 passed, 1 warning ("og:image is 1.4 MB; large images often fail to show").
- **Inputs and controls:** paste page HTML or head (or use the bookmarklet); or fill fields manually: page URL, `og:title`, `og:description`, `og:image` URL, `og:image:width` and `height`, `og:site_name`; local image file for size and dimension checks; preview theme (light, dark); device (Android, iPhone, WhatsApp Web).
- **Outputs:** the chat bubble preview at real size, with the large-image and small-thumbnail layouts; a checklist of each tag (found, missing, fallback used); image report (dimensions, aspect ratio, file size for local files, format); the fixed tag block to copy; "Re-share tip" explaining that WhatsApp caches previews and how to test with a fresh URL (adding a query string).
- **Advanced options:** compare with Facebook, X, Telegram and Slack previews side by side (reusing the Meta tag preview components); check `og:image:secure_url` and HTTPS.
- **Validation and edge cases:** relative `og:image` URLs; image on `http://`; SVG images (not supported by most link previews); missing `og:image:width` and `height` (first share may show no image); image behind a login; titles in Urdu or Arabic (preview direction RTL); very long titles cut at the observed line count; `noindex` pages still preview (explain that this is a different system); multiple `og:image` tags (first one is used).
- **Presets and examples:** a product page, a blog post, a restaurant menu page, a YouTube-style video page, a page with no Open Graph tags (fallback to `<title>` and the first image).
- **Formula or method:** Open Graph protocol (ogp.me) tags; WhatsApp behaviour is not fully documented by Meta, so size and dimension advice is labelled "observed behaviour, last checked on <date>" and must be re-tested on real Android and iPhone devices before launch and every quarter. Do not state limits as official.

### 3.2 Hreflang tag generator (`/hreflang-tag-generator/`) - Finished

Existing features:

**Modes (three tabs):** Single page set, Multi-page CSV, Return-link checker.

**Single page set**

- Each language version has a language dropdown (about 180 ISO 639-1 languages), a region dropdown (ISO 3166-1 alpha-2), an x-default button, a free-text code field and an absolute URL field. Add or remove versions; Add x-default button.
- Three presets: English + Urdu (Pakistan), US / UK English, Chinese scripts (`zh-Hans`, `zh-Hant`).
- A field for the URL of the page the tags go on, for the self-reference check.

**Validation**

- Normalises codes (language lowercase, Script Title case, REGION uppercase) and supports language-Script-REGION such as `zh-Hant-TW`.
- Errors with one-click fixes: a country code used as a language (`pk` suggests `ur-PK`), common mistakes (`jp`, `kr`, `cn`, `ua`, `UK` instead of `GB`), invalid regions, wrong subtag order, duplicate codes, empty or non-absolute URLs.
- Warnings: no x-default, 3-letter language codes, UN M49 numeric regions, mixed http and https, inconsistent trailing slashes; info on mixed hosts and one URL used for several codes.
- Error when the page is missing from its own set. Invalid rows are left out of the output.

**Output:** HTML link tags, an XML sitemap with `xhtml:link` alternates and an HTTP Link header, each with Copy and Download (`hreflang-tags.html`, `sitemap-hreflang.xml`, `hreflang-header.txt`). Share link (state in the URL fragment) and Reset. Settings persist in `localStorage` (`seo-tags:hreflang`).

**Multi-page CSV:** paste or load a CSV (up to 5 MB) with `group`, `lang`, `url` columns (header optional); rows with the same group are translations. Each group is validated; output is one multilingual XML sitemap and a collapsible per-page block of HTML tags.

**Return-link checker:** paste each page under a line like `# https://example.com/en/` followed by its link tags, head HTML or Link header; alternates are extracted from `rel=alternate hreflang` tags and Link headers. Shows a matrix of who lists whom and reports missing return links, pages that do not reference themselves, and pages referenced but not pasted.

**Tests:** `lib/metadesk/hreflang.test.ts`.

**Privacy:** nothing is fetched or uploaded.

**Upgrades:**

1. Hand off the Return-link checker to the new Hreflang validator for folder and sitemap audits, keeping the tab for quick pastes.
2. Next.js `metadata.alternates.languages` and Nuxt i18n config output alongside HTML, sitemap and header.
3. CSV template download and a "fill from URL pattern" helper (`https://example.com/{lang}/path/`) for sites with a consistent structure.
4. Show the BCP 47 subtag registry entry for each code (name in English and in its own language).
5. Citation chips on every rule pointing to Google Search Central's localized versions guidance and the BCP 47 / ISO references.
6. Move the storage key to `seokit:hreflang-tag-generator` with a one-time migration from `seo-tags:hreflang`.

### 3.3 Hreflang validator (`/hreflang-validator/`)

- **Default flow:** a sample multilingual sitemap with 3 page groups in `en`, `ur-PK` and `ar` is loaded; the report shows one missing return link and one `en-UK` code error, with fixes.
- **Inputs and controls:** source type: XML sitemap (paste or file, sitemap index supported when the child files are also opened), HTML files or a folder (reads `<link rel="alternate" hreflang>` from each), or a CSV of `url, hreflang, href`; base URL for resolving relative paths; options: require x-default (off), treat trailing slash differences as errors (on).
- **Outputs:** summary counts; issue table (severity, page, code, target, problem, fix); a cluster view showing each translation group as a row of language chips coloured by status; export CSV and Markdown.
- **Advanced options:** compare sitemap hreflang with on-page hreflang when both are provided, and list conflicts; check that hreflang targets are canonical URLs when canonical tags are available in the opened HTML.
- **Validation and edge cases:** codes in the wrong case; `x-default` used more than once in a group; a target listed in hreflang that points to a redirect or non-canonical page (only detectable from opened files); hreflang to a URL that is not in the sitemap or folder (Notice, since it may exist); sitemaps over 50,000 URLs or 50 MB (protocol limit) flagged; namespaces missing in the sitemap XML; very large folders processed in a worker with progress.
- **Presets and examples:** English and Urdu news site, Gulf store with `ar-AE`, `ar-SA` and `en-AE`, a site with `zh-Hans` and `zh-Hant`.
- **Formula or method:** rules shared with the generator (`lib/metadesk/hreflang.ts`), plus Google Search Central guidance on localized versions and the sitemaps.org protocol for sitemap limits.

### 3.4 Canonical tag checker (`/canonical-tag-checker/`)

- **Default flow:** a sample set of 5 HTML pages (a product with `?color=` variants, a paginated category, an AMP-style page) is loaded; the report shows a canonical pointing to a `noindex` page and two pages with conflicting canonicals.
- **Inputs and controls:** paste one page's HTML with its URL, open files, or open a folder with a base URL; optional HTTP headers text (to read `Link: <...>; rel="canonical"`); options: treat `http` vs `https` and `www` vs non-`www` as errors (on).
- **Outputs:** per-page row: page URL, canonical found (tag and header), resolved absolute URL, self-referencing or not, status; issue list; a duplicate cluster view (pages that canonicalise to the same target); export.
- **Advanced options:** a URL parameter list (`utm_*`, `gclid`, `fbclid`, `sort`) to explain which variants should canonicalise to the clean URL.
- **Validation and edge cases:** multiple canonical tags (Error: Google may ignore both); canonical in `<body>`; relative canonical URLs (Warning, resolved against base); canonical to a URL with a different language than the page; canonical to a page that has `noindex` or itself canonicalises elsewhere (chains); canonical and `og:url` disagreeing (Notice); pagination pages canonicalising to page 1 (Warning, with explanation).
- **Presets and examples:** product variants, paginated blog archive, a page with UTM parameters, a WordPress tag page.
- **Formula or method:** rules based on Google Search Central's documentation on consolidating duplicate URLs and RFC 6596 (the canonical link relation).

### 3.5 Internal link map (`/internal-link-map/`)

- **Default flow:** a sample folder of 12 pages is loaded and drawn as a graph: home in the centre, orphan pages in red, pages more than 3 clicks deep in amber.
- **Inputs and controls:** open a folder of HTML files (up to 2,000 pages) or paste a CSV of `source, target, anchor` links from any crawler export; base URL; options: ignore links in `nav` and `footer` (off), treat `nofollow` as not linked (off).
- **Outputs:** an interactive force graph (canvas, zoom and pan) and an accessible table view with the same data: page, inbound links count, outbound count, click depth from home, orphan flag, top anchor texts. Export CSV, PNG of the graph, and Markdown.
- **Advanced options:** highlight a page to see its inbound and outbound links; cluster by folder (`/blog/`, `/products/`); suggest internal links: pages sharing title keywords that do not link to each other.
- **Validation and edge cases:** links to fragments (`#top`) and query variants normalised; links to external domains counted separately; JavaScript-only links (`onclick`) cannot be seen and the tool says so; pages with no `<a>` elements; graph rendering of over 500 nodes switches to table-first with a simplified graph.
- **Presets and examples:** a 10-page business site, a 40-post blog, a crawler CSV sample.
- **Formula or method:** breadth-first search from the home page for click depth; in-degree and out-degree counts. No "PageRank score" is invented or displayed.

### 3.6 Title/description pixel-length checker (`/title-description-pixel-length-checker/`) - Finished

Existing features:

**Single page input:** page URL, title, meta description, optional search query (matching words bolded as in real results), optional date prefix. Device: Desktop, Mobile or Both; dark results page toggle. Compare B variant side by side. Rich result add-ons to preview (star rating, price, FAQ dropdowns, sitelinks), with a link to the schema generator. Advanced overrides for pixel limits.

**Measurement**

- Widths measured with canvas text metrics (20 px Arial for titles, 14 px Arial for descriptions), with an Arial width estimate before the browser takes over.
- Default limits: title 580 px on desktop and mobile; description 920 px desktop and 680 px mobile. Character counts shown, with a 70 to 160 character guide for descriptions. Limits marked as last verified on 2026-12-03 and subject to change.
- Colour-banded meters (empty, short, good, near the limit, over).
- When too long, shows exactly where the cut falls, with an ellipsis in the Google-style preview (URL breadcrumb, title, description).
- A note that this is a model and Google often rewrites titles and descriptions.

**Bulk CSV check:** paste or load a CSV (up to 5 MB) with `url`, `title`, `description`. Each row gets Pass or Fix with pixel and character counts and issues: missing title, title too long, title under 20 characters, duplicate title, missing description, description too long, description under 70 characters, duplicate description, URL not absolute. Filter to failing rows, pass and fail counts, Export issues CSV (`snippet-issues.csv`).

**Sharing and storage:** share link (single-page fields only) and Reset; settings in `localStorage` (`seo-tags:snippet`).

**Tests:** `lib/metadesk/serp.test.ts`.

**Upgrades:**

1. Bulk input from opened HTML files or a folder (read `<title>` and meta description directly), not only CSV.
2. Brand suffix tester: enter " - Brand" once and see which titles break the limit only because of it.
3. Measure titles in Urdu, Arabic and Hindi with the system fonts Google uses for those scripts, labelled as approximate, and RTL preview.
4. "Rewrite risk" notice when the title is missing the query words or is shorter than 20 characters, citing Google's title link guidance.
5. Export bulk results as a client-ready Markdown or print report with citation chips.
6. Move the storage key to `seokit:title-description-pixel-length-checker` with a migration.

### 3.7 Image alt text audit (`/image-alt-text-audit/`)

- **Default flow:** a sample blog post HTML is loaded; the table lists 9 images: 3 with missing `alt`, 2 with file-name alts (`IMG_2041.jpg`), 1 decorative image correctly marked `alt=""`, and 3 good.
- **Inputs and controls:** paste HTML, open files, or a folder; base URL; options: flag alt over 125 characters (on, editable 80 to 250), flag alt that repeats the nearby caption (on), treat images inside links specially (on).
- **Outputs:** a table with thumbnail (for local files or same-origin paths only), `src`, current alt, status, and an editable "suggested alt" column the user fills; export CSV for the content team; a patched HTML snippet with the user's new alts applied.
- **Advanced options:** check `<picture>`, `srcset`, CSS background images (listed as "not readable by screen readers"), SVG `<title>`, `role="img"` with `aria-label`, and icon fonts.
- **Validation and edge cases:** `alt` attribute missing versus empty (different meaning); alt text starting with "image of" or "picture of"; alt identical across many images; linked images with empty alt (the link has no name: Error); alts in a different language from the page `lang`; lazy-loaded images with `data-src`.
- **Presets and examples:** blog post, product gallery, a logo inside a link.
- **Formula or method:** WCAG 2.2 success criterion 1.1.1 and the W3C WAI alt decision tree; Google Search Central image SEO guidance. The tool does not generate alt text with AI; the page explains why a human should write it.

### 3.8 Broken link checker (`/broken-link-checker/`)

- **Default flow:** a sample static site folder is loaded; internal links are checked against the files present: 3 broken internal links and 1 link to a missing anchor `#pricing` are reported with the page and line.
- **Inputs and controls:** open a folder (a static export, saved site or docs folder), HTML files, or paste HTML with a base URL; options: check fragment anchors (on), check asset references (`src` for images, scripts, stylesheets; on), check external links (off).
- **Outputs:** issue table: source page, line, link text, target, reason (file not found, anchor not found, malformed URL, `http` link on an `https` site); grouped by target so one fix covers many pages; export CSV and Markdown.
- **Advanced options:** external link check: the browser sends requests directly from the user's machine with `mode: "no-cors"`; because responses are opaque, the tool can only report "reachable" or "network error", not 404s. The page explains this limit clearly and recommends a server-side crawler for full external checks.
- **Validation and edge cases:** trailing-slash routing (`/about/` resolving to `about/index.html` or `about.html`, configurable to match the host); case-sensitive paths on Linux hosts; `mailto:` and `tel:` validated for syntax only; links containing spaces or unencoded characters; `<base href>` tags; redirects defined in `_redirects` or `netlify.toml` (read if present, so redirected paths are not reported broken).
- **Presets and examples:** a Next.js `out/` folder, a docs folder with anchors, a single pasted page.
- **Formula or method:** URL resolution per the WHATWG URL Standard; fragment matching against `id` and `name` attributes.

### 3.9 Redirect map builder (`/redirect-map-builder/`)

- **Default flow:** a sample CSV of 10 old WordPress URLs and new paths becomes Netlify `_redirects` rules, with one chain (`/a` to `/b` to `/c`) collapsed and one loop flagged.
- **Inputs and controls:** CSV or two-column paste (`from`, `to`, optional `status`); or two URL lists (old sitemap, new sitemap) for automatic matching by slug similarity; default status (301, 302, 307, 308); output target (Netlify `_redirects`, `netlify.toml`, Apache `.htaccess`, Nginx `map`, Vercel `vercel.json`, Cloudflare bulk redirects CSV, Next.js `redirects()`); strip domain to paths (on); trailing slash policy (keep, add, remove).
- **Outputs:** rules text with copy and download using the correct filename; a table of each rule with status; issues list (chains, loops, duplicate sources, conflicting targets, sources that are also targets); auto-match review screen with confidence and accept or reject per row.
- **Advanced options:** wildcard and splat rules (`/blog/*` to `/articles/:splat`), query string handling, case-insensitive matching where the platform supports it.
- **Validation and edge cases:** absolute targets on other domains; encoded and Unicode URLs (Urdu slugs) normalised to percent-encoding; 10,000-row files processed in a worker; rules that would shadow later rules in order-sensitive formats; Windows line endings.
- **Presets and examples:** WordPress to Next.js migration, domain move from `.com.pk` to `.pk`, a shop restructure from `/product/` to `/p/`.
- **Formula or method:** each platform's redirect syntax as documented by Netlify, Apache, Nginx, Vercel and Next.js; verify each format against current docs before launch and note the date checked.

### 3.10 FAQ schema generator (`/faq-schema-generator/`)

- **Default flow:** 4 sample questions for a Karachi dental clinic are loaded; the output is a valid `FAQPage` JSON-LD block and the matching visible HTML (a `<details>` list) so the page shows what the schema says.
- **Inputs and controls:** question and answer rows (add, remove, reorder); import from pasted text (`Q:`/`A:` lines, blank-line separated pairs, or a two-column CSV); allowed HTML in answers (links, lists, bold), with sanitising; page URL; output (JSON-LD only, JSON-LD plus HTML, Next.js component).
- **Outputs:** JSON-LD script tag, visible FAQ HTML, copy and download; a validation list.
- **Advanced options:** combine with `Organization` or `MedicalClinic` entity through the full Schema.org generator (hand-off button).
- **Validation and edge cases:** empty answers; duplicate questions; answers with disallowed HTML tags stripped and listed; very long answers; FAQ content that does not match the visible page (the tool reminds users that schema must match visible content); a notice that Google shows FAQ rich results only for a limited set of authoritative sites, as stated in Google's documentation, so most sites should expect no visual change, but the markup remains valid structured data.
- **Presets and examples:** clinic, tuition academy, online store returns policy, a software product.
- **Formula or method:** Schema.org `FAQPage`, `Question` and `Answer`; Google Search Central FAQ structured data guidelines (verify the current eligibility statement before launch). Shares validation code with `lib/metadesk/schema.ts`.

### 3.11 ads.txt generator and validator (`/ads-txt-generator-and-validator/`)

- **Default flow:** an AdSense publisher ID field is shown with an example `pub-0000000000000000`; the output is the standard Google line, plus a validation panel for a pasted existing file.
- **Inputs and controls:** Generator tab: rows of ad system domain, publisher account ID, relationship (`DIRECT`, `RESELLER`), certification authority ID (optional); presets for common systems with their documented domain and certification ID filled in; `contact=`, `subdomain=`, `OWNERDOMAIN=` and `MANAGERDOMAIN=` variables. Validator tab: paste an `ads.txt` (or `app-ads.txt`).
- **Outputs:** the file text, download as `ads.txt`; validation table per line (valid, warning, error) with the reason; duplicate and conflicting lines; a note on where to upload the file (site root, `https://example.com/ads.txt`) and how long ad systems can take to re-read it.
- **Advanced options:** merge two `ads.txt` files and deduplicate; sort by ad system.
- **Validation and edge cases:** publisher IDs without the `pub-` prefix for Google; `DIRECT` written in lowercase (allowed but normalised); extra fields; comments with `#`; byte order mark; Windows line endings; a file served on a subdomain; publisher ID with a space; the same seller listed as both `DIRECT` and `RESELLER`.
- **Presets and examples:** AdSense only, AdSense plus a header bidding partner, an app's `app-ads.txt`.
- **Formula or method:** the IAB Tech Lab ads.txt specification (version 1.1) and Google AdSense's ads.txt help. The certification authority IDs in presets must be copied from each ad system's own documentation and verified before launch.

### 3.12 Schema.org JSON-LD generator (`/schema-org-json-ld-generator/`) - Finished

Existing features:

**Generator tab**

- 14 types: Article / BlogPosting, Product (Offer, rating), FAQPage, HowTo, LocalBusiness (opening hours), Organization, Person, Event, Recipe, BreadcrumbList, WebSite, VideoObject, SoftwareApplication, JobPosting.
- Type-specific fields marked required or optional, with text, URL, date, number, select and multi-line inputs and hints (ISO 8601 dates and durations like `PT1H30M`).
- Repeatable lists (FAQ questions, HowTo steps, opening hours, breadcrumbs) with Up, Down, Remove, Add. FAQ import from pasted `Q:`/`A:` lines or blank-line separated pairs.
- Several entities per page with switching, removal, and an `@id` on each for references (for example an article's publisher).
- Combine entities into one `@graph` or output separate script tags.

**Output:** live JSON-LD in a `<script type="application/ld+json">` tag, Copy, Download (`structured-data.html`), Copy JSON only. Link to Google's Rich Results Test (nothing is sent; the user pastes). Share link and Reset; form persisted in `localStorage` (`seo-tags:schema`). Sample FAQPage preloaded.

**Validation:** required and recommended properties per type; errors and warnings for missing `@context` or `@type`, unusual `@context`, duplicate `@id`, FAQ questions without name or answer, HowTo steps without text or name, breadcrumbs without name, position or URL, unknown types. Error count shown in the heading.

**Paste and validate tab:** paste raw JSON-LD or a full HTML page; every `ld+json` block is extracted and checked separately; invalid JSON reports line and column; pretty-print and re-export a single block.

**Tests:** `lib/metadesk/schema.test.ts`.

**Upgrades:**

1. Add types with clear search features: `Course`, `Dataset`, `MedicalClinic` and `Dentist` (LocalBusiness subtypes), `ProductGroup` for variants, `Review` and `QAPage`.
2. Microdata and RDFa extraction in the Paste tab, so pages that do not use JSON-LD can still be checked.
3. Citation chips per rule linking to the Google Search Central page for that rich result and to the Schema.org type page, with a "last checked" date per type.
4. Pakistan-specific helpers: PKR currency default when the page locale is `ur-PK` or `en-PK`, opening hours presets that include Friday prayer breaks, address formats for Pakistani cities.
5. Next.js and Astro component output alongside the HTML script tag.
6. Move the storage key to `seokit:schema-org-json-ld-generator` with a migration.

### 3.13 Meta tag preview (`/meta-tag-preview/`) - Finished

Existing features:

**Input**

- Basics: title, meta description and canonical URL, with pixel meters (580 px title, 920 px description) and character counts; optional target keyword for a keyword-at-start hint; Title Case button.
- Robots and head: `noindex`, `nofollow`, `max-image-preview` (large, standard, none), `max-snippet`, viewport, theme colour, author, html `lang`, charset toggle.
- Open Graph: `og:site_name`, `og:type` (website, article, product, profile, video.other, music.song), `og:title`, `og:url`, `og:description`, `og:image`, `og:image:alt`, `og:locale`, `og:image:width` and `height`. Empty fields fall back to the title, canonical and description.
- Twitter / X: card type (`summary_large_image` or `summary`), site, creator, title, description, image and alt, falling back to Open Graph.
- Import existing tags: paste page or head HTML; tags parsed into the form with a conflicts report; a bookmarklet copies the head of any page being viewed. Nothing is fetched.

**Live previews:** Google results (desktop and mobile, optional dark, truncation shown), Facebook and LinkedIn cards, an X card, and a Slack / Discord / WhatsApp unfurl. Labelled as generic mock-ups last checked 2026-12-03.

**Open Graph image checker:** load from the `og:image` URL or a local file; reports width, height, aspect ratio and file size (local files only). Flags images under 200x200, narrower than 600 px, below 1200 x 630, ratio away from 1.91:1, square images and files over 5 MB. Square-crop safe zone overlay; copy detected dimensions into the width and height fields. Local images never appear in output or share links.

**Output and checks:** code in five formats: HTML, Next.js metadata, Nuxt `useHead`, React Helmet, Astro, each with Copy and Download (`head-tags.html`, `metadata.ts`, `head.ts`, `Head.jsx`, `Head.astro`). Checks for missing or long title and description, emoji and special characters, keyword position, and non-absolute canonical, `og:url` and image URLs. Share link and Reset; form persisted in `localStorage` (`seo-tags:meta`).

**Tests:** `lib/metadesk/meta.test.ts`.

**Upgrades:**

1. Share the WhatsApp preview component with the new home tool so both always match.
2. Add hreflang alternates and JSON-LD hand-offs: "Add language versions" opens the hreflang generator with the canonical filled in.
3. Add `article:published_time`, `article:modified_time` and `product:price:amount` / `currency` fields for the relevant `og:type` values.
4. A "diff with imported" view showing exactly which tags changed since import, for client change requests.
5. Telegram preview, and RTL previews when `og:locale` is `ur_PK` or `ar_*`.
6. Move the storage key to `seokit:meta-tag-preview` with a migration.

### 3.14 robots.txt and sitemap validator (`/robots-txt-and-sitemap-validator/`)

- **Default flow:** a sample `robots.txt` for a WooCommerce-style shop and its sitemap are loaded; the tester shows that `/product/kurta-lawn/` is allowed for Googlebot but `/?add-to-cart=12` is blocked, and the sitemap check finds 2 URLs that robots.txt blocks.
- **Inputs and controls:** robots.txt tab: paste the file; user agent (Googlebot, Googlebot-Image, Bingbot, `*`, or custom); test URLs (one per line). Sitemap tab: paste XML or open files (urlset, sitemap index, image and video extensions, gzip files decompressed in the browser); base URL.
- **Outputs:** robots: parsed groups shown as a table (user agent, allow, disallow, crawl-delay), each test URL with allowed or blocked and the exact rule that decided it (longest match); warnings. Sitemap: URL count, `lastmod` range, issue table, list of URLs blocked by the pasted robots.txt, export CSV.
- **Advanced options:** compare two robots.txt versions to see which test URLs change status before deploying; generate a robots.txt from choices (block admin, cart, search, allow assets, sitemap line).
- **Validation and edge cases:** robots: rules before any `User-agent` line; `Disallow:` empty (allows all); wildcards `*` and end anchor `$`; percent-encoded paths; UTF-8 BOM; file over 500 KiB (Google reads only the first 500 KiB); `noindex` in robots.txt (not supported by Google, flagged); `Crawl-delay` (ignored by Google, used by some others). Sitemap: more than 50,000 URLs or over 50 MB uncompressed; `lastmod` not in W3C Datetime format; `lastmod` in the future; URLs on a different host; `http` URLs on an `https` site; duplicate URLs; `priority` and `changefreq` (ignored by Google, Notice only).
- **Presets and examples:** WordPress default, a shop with cart and filters, a Next.js static site, a blocked staging site.
- **Formula or method:** RFC 9309 (Robots Exclusion Protocol) for parsing and matching, Google's robots.txt documentation for Google-specific handling, and the sitemaps.org protocol. Matching is tested with the examples published in RFC 9309.

### 3.15 AdSense revenue estimator (`/adsense-revenue-estimator/`)

- **Default flow:** the form opens empty of rates, with only a worked example clearly labelled "example numbers, not real rates": 30,000 page views a month, 1.5 ad units viewed per page, page RPM entered by the user; outputs monthly and yearly estimates and the PKR equivalent at a user-entered exchange rate.
- **Inputs and controls:** monthly page views (0 to 100,000,000); method: Page RPM (USD per 1,000 page views) or CTR x CPC (CTR 0 to 100 percent, CPC in USD); traffic split by country group (percentages that must add to 100, each with its own RPM the user enters); exchange rate USD to PKR (user-entered, with a "check the current rate" note); growth rate per month (0 to 50 percent) for a 12-month projection.
- **Outputs:** monthly, yearly and 12-month projected revenue in USD and PKR; months to reach the payment threshold the user enters (prefilled with the AdSense threshold value stated on Google's payments help page, to be verified before launch); a chart of the projection; copy summary; CSV; share link with inputs in the URL hash.
- **Advanced options:** scenario comparison (low, expected, high RPM) side by side; withholding tax field (percentage the user enters, with a note to check current tax rules with a professional).
- **Validation and edge cases:** zero page views; RPM over 100 (warning: unusual, check the input); split percentages not adding to 100 (error with the difference shown); very large numbers formatted with lakh/crore grouping in `ur` and `hi`; negative growth allowed down to -50 percent.
- **Presets and examples:** a Pakistani recipe blog, a tech tutorial site, a news site, each with page views only; the user supplies RPM values from their own AdSense report.
- **Formula or method:** revenue = page views / 1,000 x page RPM, or impressions x CTR x CPC, as defined in Google AdSense's metric glossary. The tool never ships default RPM, CPC or CTR rates, because they vary by niche, country and season and any fixed number would be invented. Results are labelled estimates, not financial advice.
- **Privacy note:** inputs are saved only in `localStorage` and in the share link if the user creates one.

### Build order

Highest search demand and lowest effort first:

1. robots.txt and sitemap validator (high demand, pure parsing).
2. ads.txt generator and validator (small, high intent for bloggers applying to AdSense).
3. WhatsApp link preview checker (home; reuses Meta tag preview components).
4. FAQ schema generator (reuses `lib/metadesk/schema.ts`).
5. Redirect map builder.
6. AdSense revenue estimator.
7. Canonical tag checker and Image alt text audit (shared HTML folder reader).
8. Hreflang validator (reuses hreflang rules and the folder reader).
9. Broken link checker, then Internal link map (shared link graph).

## 4. UI and UX

**Home page.** The WhatsApp link preview checker fills the top: paste area on the start side, phone-sized chat preview on the end side. Below, the 15 tools are listed like the contents page of a reference book, in five named sections, each with a section number:

- **1. Snippets and sharing:** WhatsApp link preview checker, Meta tag preview, Title/description pixel-length checker.
- **2. International sites:** Hreflang tag generator, Hreflang validator.
- **3. Structured data:** Schema.org JSON-LD generator, FAQ schema generator.
- **4. Crawling and indexing:** robots.txt and sitemap validator, Canonical tag checker, Redirect map builder, Broken link checker, Internal link map, Image alt text audit.
- **5. Ads and income:** ads.txt generator and validator, AdSense revenue estimator.

Each entry is a line with the tool name, a one-line job and the standards it checks against ("RFC 9309, Google robots.txt docs"), not a card with an icon.

**Tool page anatomy.** Desktop (1024 px and wider), three columns: a slim left "On this page" index (Tool, Results, Rules used, How to use, FAQ, Sources); the main column with H1, intro, the tool and results; a right column with the sponsor list (sticky) above a "Rules used" box that lists the citation chips for this tool. Below the tool: How to use, explainer, FAQ, related tools and a numbered "Sources" list with dates checked.

**States.**

- **Empty:** a realistic example (the bakery head, the shop robots.txt, the clinic FAQ) with a "This is an example" label and Clear.
- **Loading:** folder reading shows "Reading 214 of 860 files" with Cancel; gzip sitemaps show "Decompressing sitemap-2.xml.gz".
- **Errors:** plain and located: "Line 7: `Disalow` is not a robots.txt directive. Did you mean `Disallow`?" "This sitemap has 61,204 URLs. The protocol limit is 50,000 per file; split it into a sitemap index."
- **Success:** a results header with counts by severity ("0 errors, 3 warnings, 5 notices") and the next action: Export CSV, Copy fixed tags, or open the related tool.

**Mobile at 360 px.** The page becomes one column; the "On this page" index turns into a sticky select at the top; the WhatsApp preview sits under the input at true phone width; issue tables become stacked cards with severity first; the sponsor list moves below the tool and above How to use.

**Keyboard and screen readers (WCAG 2.2 AA).** All tabs are proper tablists; issue tables have captions, scoped headers and sortable column buttons with `aria-sort`; citation chips are links with full accessible names ("Source: RFC 9309 section 2.2.2"); results headers are live regions; the internal link graph always has the table view as an equal alternative. Focus rings: 3 px magenta outline with a white inner gap in light mode, 3 px pink-violet `#E879F9` in dark mode.

**Autosave and reset.** As in the shared rules. A "Clear all saved data" button on the cookie policy page removes all `seokit:*` and legacy `seo-tags:*` keys.

**Undo.** Import, Clear, Reset and "Apply all fixes" can be undone once from a toast.

**Sharable URLs.** Existing share links (state in `#s=` fragment) stay for the four finished tools; add them to the WhatsApp checker (fields only), ads.txt generator, redirect map (only when under 4 KB) and AdSense estimator. Share links never include opened files.

**Print.** Every checker prints a client-ready report: domain, date, counts, issue table, sources list. The AdSense estimator prints its scenario table.

**Performance budget.** Under 150 KB gzip JS per tool route; folder readers, gzip decompression and the graph renderer load on demand. LCP under 2.5 s on 4G, CLS under 0.1 (fixed-size preview frames), INP under 200 ms (parsing of anything over 1 MB in a worker).

## 5. Visual identity

**Theme name: "Magenta Index".** The mood is a well-edited reference manual: search magenta with ink navy, confident and precise, with generous white space, numbered sections and citations. Magenta marks findings and actions; navy carries the text and structure.

**Fonts.** Exactly two families.

| Role | Family | Weights |
|---|---|---|
| Headings, section numbers, result counts | Lexend | 500, 700 |
| Body, tables, labels, citations | Mulish | 400, 700 |

Code and tags use the system monospace stack.

```ts
// app/layout.tsx
import { Lexend, Mulish } from "next/font/google";

const heading = Lexend({
  subsets: ["latin", "latin-ext"], // Lexend also has vietnamese; no cyrillic
  weight: ["500", "700"],
  variable: "--font-display",
  display: "swap",
  preload: true,
});

const body = Mulish({
  subsets: ["latin", "latin-ext", "cyrillic"], // also cyrillic-ext, vietnamese
  weight: ["400", "700"],
  variable: "--font-body",
  display: "swap",
  preload: false,
});
```

Lexend has no Cyrillic, so `ru` headings use Mulish 700.

**Colour tokens.**

| Token | Light | Dark | Use |
|---|---|---|---|
| `--tk-brand` | `#C026D3` | `#C026D3` | Magenta: primary buttons, citation chips, section numbers, active tab |
| `--tk-brand-ink` | `#FFFFFF` | `#FFFFFF` | Text on magenta fills |
| `--tk-accent-2` | `#1E2A5A` | `#AEB9F2` | Ink navy: headings, table headers, links |
| `--tk-brand-text` | n/a | `#E879F9` | Magenta tone for text and focus rings in dark mode only |
| `--tk-bg` | `#FBF8FC` | `#0D1026` | Page background (warm paper white; deep ink) |
| `--tk-surface` | `#FFFFFF` | `#161A36` | Tool panels, tables |
| `--tk-ink` | `#141B3D` | `#EEEAF4` | Body text |
| `--tk-muted` | `#5B5F7A` | `#A3A6C2` | Help text, dates checked |
| `--tk-border` | `#E3DCE8` | `#2A2F52` | Panel borders, table rules |
| `--tk-success` | `#12804A` | `#4FD1A0` | Passed checks |
| `--tk-warning` | `#9A5B00` | `#F5B94A` | Warnings |
| `--tk-danger` | `#C0262D` | `#FF7A8A` | Errors |

Measured with `node scripts/contrast.mjs`:

| Pair | Light | Dark |
|---|---|---|
| ink on bg | 15.90:1 | 15.82:1 |
| muted on bg | 5.93:1 | 7.85:1 |
| muted on surface | 6.24:1 | 7.12:1 |
| accent-2 on bg | 12.99:1 | 9.85:1 |
| accent-2 on surface | 13.69:1 | 8.92:1 |
| brand-ink on brand | 4.71:1 | 4.71:1 |
| brand-text on dark bg and surface | n/a | 7.62:1 and 6.91:1 |
| success / warning / danger on surface | 4.99 / 5.43 / 5.90:1 | 8.87 / 9.65 / 6.80:1 |

Magenta `#C026D3` on the light background is 4.47:1, just under 4.5, so it is never used for body-size text in light mode: only for fills with white text, chips, borders and headings 24 px and larger. In dark mode the brand fill stays `#C026D3` (3.98:1 on the dark bg, used for fills only) and magenta text uses `#E879F9`.

**Layout: reference.** The registry archetype is "reference", applied concretely:

- **Header:** logo mark and wordmark "seokit" in Lexend 700 at the start; a horizontal list of the five section names as plain text links (no mega menu); a search box that searches tools, FAQ and rule names ("hreflang x-default", "crawl-delay"); the language switcher at the end as a text link with the language's own name.
- **Home structure:** the WhatsApp tool, then the numbered contents list (sections 1 to 5), then "Rules this site checks" (a compact index of all rule IDs linking to the tools), then blog posts and FAQ.
- **Tool page grid:** 12 columns: index 2, main 7, right rail 3. Content below the tool uses a 68-character measure for readability.
- **Panels:** 4 px corner radius, 1 px `--tk-border`, no shadows; tables with horizontal rules only and navy header text. Icons are minimal 1.5 px stroke line icons used only for severity (circle, triangle, square), never decorative.
- **Signature detail: citation chips.** Every finding ends with a small magenta chip such as `G-HREF-3` or `RFC9309 2.2.2`; hovering or focusing shows the rule text and date checked, and clicking jumps to the numbered "Sources" list at the bottom of the page, like footnotes in a reference book. No other project in the network cites its sources inline like this.
- **Motion:** a magenta underline slides under the active tab (180 ms); citation chip popovers fade in (120 ms); the rank-bar in the logo animates once on the home page (bars rise in 400 ms). With `prefers-reduced-motion: reduce`, all three are instant.

**How this differs from its sisters.** CSV Toolkit (csvbench) is a spreadsheet-green dashboard. JSON & Data Converter (jsonbench) is a terminal console in lime on near-black. Developer Code Converters (codeconvert) is a cyan split workbench with two panes and a seam. Developer and Text Utilities (devutils) is a slate sidebar app with yellow caret highlights. SEO Toolkit is the only one designed as a reference manual: numbered sections, an on-page index, footnote-style citation chips, a warm paper background and a magenta and navy palette with Lexend headings.

**Logo prompt.**

> A flat vector logo mark: a round magnifier lens with a short handle at the lower right, in ink navy #1E2A5A. Inside the lens, three vertical bars rise from left to right like a small bar chart; the tallest bar is search magenta #C026D3 and the two shorter bars are navy. Geometric construction on a 24-unit grid, uniform 2-unit stroke for the lens ring and handle, flat fills, rounded caps, no gradients, no shadows, no text. Clear and readable at 16 px, with the magenta bar as the focal point.

**Negative prompt:** text, letters, numbers, the letter G, search engine logos, gradient, glow, 3D, glass reflections, arrows, rocket, globe, trophy, stars, photo, clutter, more than two colours plus white.

**Variants:**

- **Favicon:** the lens with only the tallest magenta bar inside, thicker 3-unit ring, tested at 16 and 32 px.
- **Horizontal lockup:** mark plus "seokit" in Lexend 700 navy, 0.5x mark-width gap.
- **Dark mode:** lens and short bars `#AEB9F2`, tall bar `#E879F9`, on `#0D1026`.

**Deliverables in `public/brand/`:** `logo.svg`, `logo-horizontal.svg`, `logo-dark.svg`, `favicon.ico` (16, 32, 48), `apple-touch-icon.png` (180x180), `og-default.png` (1200x630: paper background, wordmark, a sample citation chip).

## 6. Languages

English at the root and 10 more locales under prefixes: `es` Spanish, `pt` Portuguese, `fr` French, `de` German, `ru` Russian, `ar` Arabic, `ur` Urdu, `hi` Hindi, `id` Indonesian, `zh` Chinese (Simplified).

**Routing.**

- `app/[locale]/...` with `generateStaticParams`; English in `app/...` at the root.
- English slugs in every locale (`/ar/hreflang-tag-generator/`).
- No automatic redirect by IP or browser language; a dismissible suggestion banner (`seokit:locale-hint`).
- The site's own hreflang must pass its own Hreflang validator; add that as a CI step.

**Messages.**

- Typed JSON messages per locale; English is the type source.
- Missing keys fall back to English and fail CI.
- Rule IDs, tag names (`og:image`, `rel="canonical"`), directives (`Disallow`) and code are never translated; rule messages and fixes are.

**Formatting.**

- `Intl.NumberFormat` for counts and money, `Intl.DateTimeFormat` for "last checked" dates and sitemap `lastmod` display.
- AdSense estimator: USD with `Intl.NumberFormat(locale, { style: "currency", currency: "USD" })`, PKR alongside.
- `ar`: Arabic-Indic or Latin digits as a user setting; URLs, codes and tags always Latin.
- `ur`: lakh/crore grouping option for PKR amounts in the AdSense estimator (`Rs 1,25,000`).
- `hi`: lakh grouping (`en-IN` style).

**RTL for `ar` and `ur`.**

- `dir="rtl"`; logical CSS properties; the "On this page" index moves to the right and the sponsor rail to the left.
- Mirrored icons only where direction matters (next, back, expand); severity icons are not mirrored.
- URLs, tags, code blocks, robots.txt, ads.txt and number inputs stay `dir="ltr"`. The WhatsApp and Google previews switch direction based on the previewed page's language, not the UI language.
- Charts in the AdSense estimator stay LTR.

**Fonts per script.**

- `ar`: Noto Naskh Arabic; Mulish for Latin fragments.
- `ur`: Noto Nastaliq Urdu with line height 2.0 or more; Mulish for Latin fragments.
- `hi`: Noto Sans Devanagari; Mulish for Latin fragments.
- `zh`: system stack (`"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`), no web font.
- `ru`: Mulish for body and headings, because Lexend lacks Cyrillic.

**Project table.**

| Tool | Localised beyond words |
|---|---|
| WhatsApp link preview checker | Example pages in the locale's language; RTL previews for `ar` and `ur` pages |
| Title/description pixel-length checker | Notes on how non-Latin scripts are measured; examples in the locale's script |
| Hreflang tag generator and validator | Presets per locale (`ur-PK` plus `en-PK`, `ar-AE` plus `ar-SA`, `pt-BR` plus `pt-PT`, `es-ES` plus `es-MX`, `zh-Hans` plus `zh-Hant`, `hi-IN` plus `en-IN`) |
| Schema.org JSON-LD generator | Currency default per locale, address formats, opening hours patterns (Friday prayer break presets for `ur` and `ar`) |
| AdSense revenue estimator | Local currency beside USD with a user-entered exchange rate; lakh grouping |
| ads.txt generator | None beyond words; the file format is fixed |

**Rollout order.**

| Order | Locale | Reason |
|---|---|---|
| 1 | `es` | Large SEO freelancer and publisher audience |
| 2 | `pt` | Brazil's large blogging and SEO community |
| 3 | `ur` | Pakistani bloggers and freelancers are a core audience; AdSense and WhatsApp previews matter here |
| 4 | `ar` | Gulf businesses with Arabic and English sites need hreflang |
| 5 | `id` | Large blogging and AdSense publisher base |
| 6 | `hi` | Large blogging audience |
| 7 | `de` | Technical SEO audience, high standard for accuracy |
| 8 | `fr` | France and francophone Africa |
| 9 | `ru` | Lexend fallback needed; smaller overlap with Google-focused tools |
| 10 | `zh` | Google-focused tools have the smallest overlap with Chinese search habits |

**SEO per locale.** Native-written title, description, H1, intro and FAQ in each locale (for example the Urdu WhatsApp page speaks about sharing a shop's product link in a customer group). Hreflang for all 11 versions plus `x-default`, and a sitemap per locale in a sitemap index. This site is its own showcase, so it must score zero errors in its own hreflang, canonical, robots and sitemap checks.

## 7. Technical SEO

- **Rendering:** static export; every tool page renders H1, intro, steps, explainer, FAQ, sources list and JSON-LD at build time; tools are client islands; pages remain useful without JavaScript.
- **URLs:** `trailingSlash: true`, lowercase, one self-referencing canonical per page per locale, absolute.
- **Robots and sitemap:** `app/robots.ts` allows all and lists the sitemap index; the robots.txt passes the site's own validator. `sitemap.xml` lists only `ready: true` tools and content pages, with real `lastModified` and hreflang alternates. Coming-soon tools are `noindex`, excluded from the sitemap and menus.
- **Metadata:** Open Graph and Twitter `summary_large_image`; `og:image:width`, `og:image:height` and `og:image:alt` always set (the site must pass its own WhatsApp and Meta tag checks). `scripts/fix-export.mjs` generates one OG image per tool: tool name in Lexend navy, a magenta citation chip, paper background.
- **JSON-LD:**
  - Home: `WebSite` with `SearchAction`, and `Organization` with the owner as founder `Person`.
  - Each tool: `WebApplication` with `applicationCategory: "BusinessApplication"` (SEO tools) and `offers` at 0, `isAccessibleForFree: true`.
  - `BreadcrumbList` on every inner page.
  - `FAQPage` only where the FAQ is visible.
  - `HowTo` where steps are shown.
  - All JSON-LD must pass the site's own Schema.org validator in CI.
- **Error pages:** `app/not-found.tsx` with the tool and rule search and links to the five sections.
- **Performance:**
  - `next/font` with `display: "swap"`, only Lexend 700 preloaded.
  - AVIF or WebP images with width and height; OG images PNG.
  - Folder readers, gzip (`DecompressionStream`), the graph renderer and the CSV parser load on demand.
- **Headers in `netlify.toml`:** immutable caching for `/_next/static/*` and `/brand/*`; revalidating HTML. Security headers: CSP with `default-src 'self'`, `script-src 'self' https://www.googletagmanager.com`, `connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https:` (the og:image URL loader and the opt-in external link check need `https:`; document why), `img-src 'self' data: blob: https:` (previews show remote og:images), `worker-src 'self' blob:`, `style-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`; `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` disabling camera, microphone and geolocation.
- **Internal links:** `related` lists in `site.config.ts`, section hubs on the home page, the rule index, and sister sites through the shared catalog (devutils for contrast checks, codeconvert for HTML to JSX of meta snippets, jsonbench for JSON-LD formatting, csvbench for cleaning crawl CSVs).
- **Monitoring:** Search Console and Bing Webmaster verification files; Lighthouse CI 95+ in all categories on home and three tool pages; link checker in CI (the site's own Broken link checker logic can run in Node for this).

## 8. On-page SEO

Titles are 60 characters or fewer and descriptions 140 to 160; counts in brackets are measured.

### Home: WhatsApp link preview checker (`/`)

- **Intent:** see and fix how a link looks when shared on WhatsApp.
- **Keywords:** whatsapp link preview, whatsapp link preview not showing, whatsapp og image size, check whatsapp share preview, whatsapp link thumbnail.
- **Title (43):** WhatsApp Link Preview Checker - SEO Toolkit
- **Description (158):** See how your link will look when shared on WhatsApp, and find why the image or title is missing. Checks Open Graph tags and image size. Free, in your browser.
- **H1:** WhatsApp Link Preview Checker
- **Intro:** Paste your page's head or Open Graph tags to see the WhatsApp preview in light and dark chats, with a checklist of what is missing and the fixed tags to copy.
- **How to use:** 1. Paste the page HTML or use the bookmarklet. 2. Check the chat preview. 3. Fix any listed tag. 4. Re-share with a fresh URL to clear WhatsApp's cache.
- **FAQ:** Why is my WhatsApp link preview not showing an image? What size should the og:image be? How do I refresh an old WhatsApp preview? Does WhatsApp use the meta description? Can you fetch my page for me?
- **Related:** Meta tag preview, Title/description pixel-length checker, Schema.org JSON-LD generator.

### Hreflang tag generator (`/hreflang-tag-generator/`)

- **Intent:** create correct hreflang tags or sitemap entries.
- **Keywords:** hreflang tag generator, hreflang validator, hreflang sitemap, x-default hreflang, multilingual seo.
- **Title (46):** Hreflang Tag Generator (HTML, Sitemap, Header)
- **Description (155):** Generate hreflang tags as HTML, XML sitemap entries or HTTP headers. Validates language and region codes, x-default and return links. Runs in your browser.
- **H1:** Hreflang Tag Generator and Validator (HTML, Sitemap)
- **Intro:** Build hreflang sets for multilingual sites, catch invalid codes like en-UK, and check that every language version links back to the others.
- **How to use:** 1. Add each language version and its URL. 2. Add x-default. 3. Fix any flagged code. 4. Copy the HTML, sitemap or header.
- **FAQ:** Is it en-UK or en-GB? Do I need x-default? Should hreflang go in the sitemap or the head? What are return links? How do I tag Urdu for Pakistan?
- **Related:** Hreflang validator, Meta tag preview, Schema.org JSON-LD generator.

### Hreflang validator (`/hreflang-validator/`)

- **Intent:** audit hreflang across a site.
- **Keywords:** hreflang checker, hreflang validator, hreflang errors, hreflang return tag errors, check hreflang sitemap.
- **Title (39):** Hreflang Validator - Check a Whole Site
- **Description (157):** Check hreflang across a sitemap or a folder of HTML files: missing return links, invalid codes, x-default and canonical conflicts. Export CSV. Free, private.
- **H1:** Hreflang Validator
- **Intro:** Open your sitemap or site files and see every hreflang problem by page group, with a fix for each and a CSV to share.
- **How to use:** 1. Paste the sitemap or open the folder. 2. Set the base URL. 3. Review the clusters. 4. Export the issues.
- **FAQ:** What does "no return tags" mean? Can hreflang point to a redirected URL? Why can't the tool fetch my pages? How many URLs can it check?
- **Related:** Hreflang tag generator, Canonical tag checker, robots.txt and sitemap validator.

### Canonical tag checker (`/canonical-tag-checker/`)

- **Intent:** find canonical tag mistakes.
- **Keywords:** canonical tag checker, check canonical url, duplicate canonical tags, canonical tag errors, rel canonical validator.
- **Title (40):** Canonical Tag Checker for Duplicate URLs
- **Description (160):** Check canonical tags across pages: missing, multiple, relative, chained or pointing to noindex pages. See duplicate clusters and export fixes. Free and private.
- **H1:** Canonical Tag Checker
- **Intro:** Paste a page or open your site files to see each canonical tag, whether it points where you expect, and which pages compete as duplicates.
- **How to use:** 1. Paste HTML or open files. 2. Set the base URL. 3. Review issues and clusters. 4. Export the fixes.
- **FAQ:** Should every page have a self-referencing canonical? What happens with two canonical tags? Should page 2 canonicalise to page 1? Is canonical a directive?
- **Related:** Hreflang validator, Redirect map builder, robots.txt and sitemap validator.

### Internal link map (`/internal-link-map/`)

- **Intent:** see how pages link to each other and find orphans.
- **Keywords:** internal link map, internal link checker, find orphan pages, site structure visualizer, click depth checker.
- **Title (40):** Internal Link Map and Orphan Page Finder
- **Description (158):** Map internal links for a small site from its HTML files or a crawl CSV. Find orphan pages, deep pages and missing links, as a graph or a table. Free, private.
- **H1:** Internal Link Map
- **Intro:** Open your site's files or a link export to see every internal link as a map and a table, with orphan and deep pages highlighted.
- **How to use:** 1. Open the folder or paste the CSV. 2. Set the home page. 3. Explore the map or table. 4. Export the findings.
- **FAQ:** What is an orphan page? What click depth is too deep? Does it count menu links? Can it crawl my live site?
- **Related:** Broken link checker, Canonical tag checker, Image alt text audit.

### Title/description pixel-length checker (`/title-description-pixel-length-checker/`)

- **Intent:** check whether a title or description will be cut off.
- **Keywords:** title pixel width, title tag length checker, meta description length, serp preview tool, google snippet preview.
- **Title (42):** Title and Description Pixel Length Checker
- **Description (155):** Measure title and meta description pixel width against Google's search result limits on desktop and mobile. Bulk CSV check. Runs privately in your browser.
- **H1:** Title and Description Pixel Length Checker: SERP Snippet Preview
- **Intro:** See where Google cuts your title and description by pixel width on desktop and mobile, compare two variants and check a whole CSV of pages at once.
- **How to use:** 1. Enter the title, description and URL. 2. Add a test query. 3. Read the meters and preview. 4. Use Bulk for many pages.
- **FAQ:** Why pixels and not characters? What is the title limit in pixels? Why did Google change my title? Are mobile limits different?
- **Related:** Meta tag preview, Schema.org JSON-LD generator, Hreflang tag generator.

### Image alt text audit (`/image-alt-text-audit/`)

- **Intent:** find images with missing or poor alt text.
- **Keywords:** alt text checker, image alt text audit, missing alt tags, check alt attributes, alt text seo.
- **Title (37):** Image Alt Text Checker and Audit Tool
- **Description (156):** Find images with missing, empty, file-name or overlong alt text in your pages, write better alts in a table and export them for your team. Free and private.
- **H1:** Image Alt Text Audit
- **Intro:** Paste a page or open your site files to list every image with its alt text, see which ones need work, and write replacements in one place.
- **How to use:** 1. Paste HTML or open files. 2. Review the image table. 3. Write suggested alts. 4. Export CSV or patched HTML.
- **FAQ:** When should alt be empty? How long should alt text be? Does alt text help SEO? Why not generate alt text with AI?
- **Related:** Broken link checker, Internal link map, devutils color contrast checker.

### Broken link checker (`/broken-link-checker/`)

- **Intent:** find broken links before publishing.
- **Keywords:** broken link checker, find broken links, dead link checker, check links in html, 404 link finder.
- **Title (41):** Broken Link Checker for Static Site Files
- **Description (157):** Find broken internal links, missing anchors and assets in your site's HTML files before you deploy. Grouped fixes and CSV export. Runs in your browser, free.
- **H1:** Broken Link Checker
- **Intro:** Open your site's build folder or pages to find links to missing pages, missing `#anchors` and missing images before visitors do.
- **How to use:** 1. Open the folder. 2. Choose what to check. 3. Review grouped issues. 4. Export and fix.
- **FAQ:** Can it check external links? Why does it need my files instead of a URL? Does it understand Netlify redirects? Are mailto links checked?
- **Related:** Internal link map, Redirect map builder, Image alt text audit.

### Redirect map builder (`/redirect-map-builder/`)

- **Intent:** create redirect rules for a site migration.
- **Keywords:** redirect map, 301 redirect generator, htaccess redirect generator, netlify redirects, bulk redirect generator.
- **Title (41):** Redirect Map Builder - 301 Rules from CSV
- **Description (158):** Turn a CSV of old and new URLs into 301 rules for Netlify, Apache, Nginx, Vercel, Cloudflare or Next.js. Finds chains, loops and duplicates. Free and private.
- **H1:** Redirect Map Builder
- **Intro:** Paste old and new URLs and get redirect rules for your host, with chains collapsed and loops caught before they go live.
- **How to use:** 1. Paste the CSV or two URL lists. 2. Pick your platform. 3. Fix chains and loops. 4. Download the rules file.
- **FAQ:** 301 or 308? How do I redirect a whole folder? What is a redirect chain? Can it match old and new URLs automatically?
- **Related:** Canonical tag checker, Broken link checker, robots.txt and sitemap validator.

### FAQ schema generator (`/faq-schema-generator/`)

- **Intent:** create FAQPage structured data.
- **Keywords:** faq schema generator, faqpage schema, faq json-ld generator, faq structured data, faq rich results.
- **Title (38):** FAQ Schema Generator (FAQPage JSON-LD)
- **Description (154):** Create valid FAQPage JSON-LD and matching visible FAQ HTML from your questions and answers. Import from text, check for errors and copy. Free and private.
- **H1:** FAQ Schema Generator
- **Intro:** Write or paste your questions and answers to get FAQPage JSON-LD plus the visible FAQ block, so your markup always matches the page.
- **How to use:** 1. Add questions and answers or import text. 2. Fix any warnings. 3. Choose the output. 4. Copy into your page.
- **FAQ:** Will FAQ schema show stars or dropdowns in Google? Can answers contain links? Must the FAQ be visible on the page? How many questions should I add?
- **Related:** Schema.org JSON-LD generator, Meta tag preview, Title/description pixel-length checker.

### ads.txt generator and validator (`/ads-txt-generator-and-validator/`)

- **Intent:** create or check an ads.txt file.
- **Keywords:** ads.txt generator, ads.txt validator, adsense ads.txt, ads.txt file example, app-ads.txt checker.
- **Title (36):** ads.txt Generator and Validator Tool
- **Description (154):** Create a correct ads.txt or app-ads.txt for AdSense and other ad systems, or paste yours to find errors line by line. Download the file. Free and private.
- **H1:** ads.txt Generator and Validator
- **Intro:** Enter your publisher IDs to get a correct ads.txt, or paste your current file to find format errors and duplicates line by line.
- **How to use:** 1. Add your ad systems and IDs. 2. Download `ads.txt`. 3. Upload it to your site root. 4. Validate the live copy by pasting it.
- **FAQ:** What is the AdSense ads.txt line? Where do I upload ads.txt on Blogger or WordPress? How long until AdSense sees it? What is the difference between DIRECT and RESELLER?
- **Related:** AdSense revenue estimator, robots.txt and sitemap validator, Meta tag preview.

### Schema.org JSON-LD generator (`/schema-org-json-ld-generator/`)

- **Intent:** generate and validate structured data.
- **Keywords:** schema markup generator, json-ld generator, schema.org generator, structured data validator, rich results.
- **Title (41):** Schema Markup Generator - JSON-LD for SEO
- **Description (155):** Create and validate Schema.org JSON-LD for FAQ, Product, Article, LocalBusiness, Event and more by page type. Checks required fields. Runs in your browser.
- **H1:** Schema Markup Generator: JSON-LD for Rich Results
- **Intro:** Fill in a form for 14 schema types, combine entities in an @graph, and validate required properties, dates, URLs and currencies before you publish.
- **How to use:** 1. Pick a type. 2. Fill the required fields. 3. Add more entities if needed. 4. Copy the script tag.
- **FAQ:** JSON-LD or microdata? Does schema improve rankings? How do I link entities with @id? Why does my markup show no rich result?
- **Related:** FAQ schema generator, Meta tag preview, Title/description pixel-length checker.

### Meta tag preview (`/meta-tag-preview/`)

- **Intent:** write and preview meta and social tags.
- **Keywords:** meta tag preview, meta tag generator, open graph generator, twitter card generator, og image checker, seo meta tags.
- **Title (46):** Meta Tag and Open Graph Generator with Preview
- **Description (153):** Preview your meta tags as Google, Facebook, X and WhatsApp/Slack cards. Edit title, description and Open Graph, then copy the code. Runs in your browser.
- **H1:** Meta Tag and Open Graph Generator with Live Preview
- **Intro:** Build the head of your page: title, description, canonical, robots, Open Graph and X cards, with live previews and code for HTML, Next.js, Nuxt, Helmet or Astro.
- **How to use:** 1. Fill or import your tags. 2. Check each preview. 3. Fix flagged issues. 4. Copy the code for your framework.
- **FAQ:** What size should og:image be? Do I need Twitter tags if I have Open Graph? Why is Facebook showing an old image? Does meta keywords matter?
- **Related:** WhatsApp link preview checker, Title/description pixel-length checker, Schema.org JSON-LD generator.

### robots.txt and sitemap validator (`/robots-txt-and-sitemap-validator/`)

- **Intent:** check robots.txt rules and sitemap files.
- **Keywords:** robots.txt validator, robots.txt tester, sitemap validator, check sitemap xml, robots.txt checker.
- **Title (43):** robots.txt Tester and XML Sitemap Validator
- **Description (157):** Test robots.txt rules against any URL and user agent, and validate XML sitemaps for limits, dates and blocked URLs. Based on RFC 9309. Free, in your browser.
- **H1:** robots.txt Tester and Sitemap Validator
- **Intro:** Paste your robots.txt to see exactly which rule allows or blocks a URL, then check your sitemap for format errors and URLs your robots.txt blocks.
- **How to use:** 1. Paste robots.txt. 2. Pick a user agent and test URLs. 3. Paste or open the sitemap. 4. Fix and export the issues.
- **FAQ:** Does Disallow stop a page being indexed? Does Google use crawl-delay? How many URLs can a sitemap hold? Do priority and changefreq matter?
- **Related:** Canonical tag checker, Redirect map builder, Hreflang validator.

### AdSense revenue estimator (`/adsense-revenue-estimator/`)

- **Intent:** estimate ad income from traffic.
- **Keywords:** adsense revenue calculator, adsense earnings estimator, rpm calculator, adsense income in pakistan, blog income calculator.
- **Title (42):** AdSense Revenue Estimator - RPM Calculator
- **Description (159):** Estimate AdSense income from page views and your own RPM or CTR and CPC, in USD and PKR, with a 12-month projection and scenarios. Estimates only, free to use.
- **H1:** AdSense Revenue Estimator
- **Intro:** Enter your page views and the RPM from your own AdSense report to estimate monthly and yearly income in dollars and rupees, with low and high scenarios.
- **How to use:** 1. Enter monthly page views. 2. Enter your RPM or CTR and CPC. 3. Set the exchange rate. 4. Compare scenarios and export.
- **FAQ:** What is page RPM? Why doesn't the tool show typical RPM rates? When does AdSense pay out? How do I convert earnings to PKR?
- **Related:** ads.txt generator and validator, Title/description pixel-length checker, moneycalc tools.

### Site pages

| Page | Title (chars) | Description (chars) |
|---|---|---|
| Home | WhatsApp Link Preview Checker - SEO Toolkit (43) | See how your link will look when shared on WhatsApp, and find why the image or title is missing. Checks Open Graph tags and image size. Free, in your browser. (158) |
| About | About SEO Toolkit (17) | Who builds SEO Toolkit, why every check runs in your browser, and how each rule is tied to a published source with the date it was last checked by hand. (152) |
| Contact | Contact - SEO Toolkit (21) | Found a rule that is out of date or a wrong result? Email Shoaib Arif or reach him on GitHub and LinkedIn. No contact form and no tracking of your messages. (156) |
| Privacy | Privacy Policy - SEO Toolkit (28) | Pages, sitemaps and files you check never leave your browser. See what SEO Toolkit keeps in localStorage, how to clear it, and how consent-based analytics work. (160) |
| Cookies | Cookie Policy - SEO Toolkit (27) | Every cookie and localStorage key SEO Toolkit uses, including older seo-tags keys, what each one stores, how long it lasts and how to clear them in one click. (158) |
| Sponsors | Sponsor SEO Toolkit (19) | Place your product beside 15 free technical SEO tools used by site owners, bloggers and SEO freelancers. See how the sponsor slots work and how to get in touch. (160) |

### Blog post outlines

**1. `whatsapp-link-preview-not-showing-image`**

- **Angle:** a Lahore clothing shop shares a new collection link in customer groups and the preview has no image; walk through finding the cause (missing `og:image`, image too heavy, relative URL, cached preview) and fixing it, then re-testing.
- **Sections:** how WhatsApp builds a preview; the five common causes; walk-through with the checker; fixing tags in WordPress and Next.js; refreshing a cached preview; common mistakes; FAQ.
- **Links to:** WhatsApp link preview checker, Meta tag preview, Title/description pixel-length checker, imgshrink image compressor, the other post.
- **Verify first:** test on real Android and iPhone devices with images of several sizes and record the results with dates; check Meta's current developer documentation for any stated limits; never present observed limits as official.

**2. `hreflang-for-urdu-and-english-sites-pakistan`**

- **Angle:** a Pakistani business adds an Urdu version to its English site and sees the wrong language in search results; walk through choosing codes (`ur-PK`, `en-PK` or plain `en`), building tags, adding x-default and validating return links.
- **Sections:** when region codes help and when they do not; the tag set for English plus Urdu; HTML versus sitemap placement; x-default; validating; common mistakes (`ur-PAK`, `pk`, missing return links); FAQ.
- **Links to:** Hreflang tag generator, Hreflang validator, Canonical tag checker, urdukit, the other post.
- **Verify first:** Google Search Central localized versions documentation (current wording); ISO 639-1 and ISO 3166-1 codes used; a real test site validated with the tool.

## 9. Quality bar: not vibe coded

**Writing.**

- No em dashes or en dashes anywhere, including rule messages, citation popovers and exports.
- None of the banned phrases in `docs/PROJECT_RULES.md`: no "unlock", "seamless", "elevate", "delve", "robust", "skyrocket your rankings", "in today's fast-paced world".
- No fake testimonials, user counts or ranking claims ("rank #1 with this tool"). No "SEO score out of 100".
- Plain, sourced voice: every rule message names the rule and the source; limits that Google does not publish are labelled as observed, with the date.
- Real examples: a Lahore bakery, a Karachi clinic, a Rawalpindi tuition academy, an Urdu news site, not "Example Corp".

**Design.**

- No gradient hero, no rocket or trophy illustrations, no emoji. The paper background, numbered sections and citation chips carry the identity.
- No default component-library look; tables, tabs and chips styled with the section 5 tokens.
- 8 px spacing scale; 4 px inside chips and table cells.
- Real empty states with examples; no lorem ipsum.

**Code.**

- Strict TypeScript; pure functions in `lib/metadesk/` (existing) and new `lib/rules/`, `lib/robots/`, `lib/sitemap/`, `lib/links/`, `lib/adstxt/`, `lib/redirects/`.
- Every rule in `lib/rules/` has an id, severity, message, fix, source URL and checked date, and at least one passing and one failing test case.
- Tests with real inputs: RFC 9309 examples, real WordPress and Next.js robots.txt files, a 50,001-URL sitemap for the limit check, Urdu and Arabic URLs, Windows line endings.
- No dead code; legacy `seo-tags:*` keys migrated once and then removed.
- `node scripts/check-bundle.mjs` passes.

**Accuracy.**

- Each rule's source is noted in a code comment and shown as a citation chip.
- Values that change (Google pixel limits, preview behaviour, FAQ rich result eligibility, AdSense payment threshold, ad system certification IDs) live in one dated data file, `lib/rules/data.ts`, with a "last checked" date shown on each tool page. The existing `lib/metadesk/limits.ts` moves into it.
- The AdSense estimator never ships default rates.

## 10. Definition of done

**Tools**

- [ ] All 15 tools built in the reference layout and marked `ready: true`.
- [ ] Upgrades for the four finished tools shipped, with `seo-tags:*` data migrated.
- [ ] Every finding shows a citation chip linked to a dated source.

**Languages**

- [ ] English plus `es`, `pt`, `fr`, `de`, `ru`, `ar`, `ur`, `hi`, `id`, `zh` live with native copy.
- [ ] Key-parity check in CI.
- [ ] RTL checked for `ar` and `ur`; previews follow the previewed page's direction.

**SEO**

- [ ] Titles and descriptions from section 8 within limits.
- [ ] Sitemaps with hreflang and `x-default`, robots.txt and canonicals, all passing the site's own validators in CI.
- [ ] JSON-LD validated by the site's own validator and the Rich Results Test.
- [ ] OG image per tool with width, height and alt.
- [ ] Custom 404 with search.
- [ ] Two blog posts published.

**Identity**

- [ ] Lexend and Mulish via `next/font`, tokens from section 5, citation chips built.
- [ ] Logo files in `public/brand/` (svg, horizontal, dark, favicon.ico, apple-touch-icon 180, og 1200x630).

**Accessibility**

- [ ] Keyboard-only pass of every tool, tab set and sortable table.
- [ ] axe with no serious issues; contrast pairs from section 5 verified.
- [ ] Internal link map usable fully through its table view with a screen reader.

**Tests and performance**

- [ ] Unit tests pass for every rule and parser.
- [ ] Bundle check passes (under 150 KB gzip JS per route).
- [ ] Lighthouse CI 95+ in all categories on home and three tool pages.

**Legal and sponsors**

- [ ] About, Contact, Privacy Policy, Cookie Policy, Terms, Disclaimer (AdSense estimates are not financial advice) and Sponsors pages per `docs/PROJECT_RULES.md`.
- [ ] Sponsor list with 5 slots beside every tool.
- [ ] Cookie policy lists every `seokit:*` and legacy `seo-tags:*` key.

**Deployment**

- [ ] Deployed to https://seokit.netlify.app with headers active and verified in Search Console and Bing Webmaster.
