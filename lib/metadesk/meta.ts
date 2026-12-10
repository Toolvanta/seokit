import { LIMITS } from "./limits.ts";
import { arialMeasurer, measureTextPx, type Measurer } from "./serp.ts";
import { EMOJI_RE, escapeAttr, escapeHtml, isAbsoluteUrl, unescapeHtml, type Issue } from "./util.ts";

export interface MetaFields {
  title: string;
  description: string;
  canonical: string;
  noindex: boolean;
  nofollow: boolean;
  maxImagePreview: "" | "none" | "standard" | "large";
  maxSnippet: string;
  viewport: string;
  charset: boolean;
  themeColor: string;
  author: string;
  lang: string;
  siteName: string;
  ogType: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogLocale: string;
  twitterCard: "summary" | "summary_large_image";
  twitterSite: string;
  twitterCreator: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
}

export const DEFAULT_VIEWPORT = "width=device-width, initial-scale=1";

export const DEFAULT_META: MetaFields = {
  title: "",
  description: "",
  canonical: "",
  noindex: false,
  nofollow: false,
  maxImagePreview: "",
  maxSnippet: "",
  viewport: DEFAULT_VIEWPORT,
  charset: true,
  themeColor: "",
  author: "",
  lang: "en",
  siteName: "",
  ogType: "website",
  ogTitle: "",
  ogDescription: "",
  ogUrl: "",
  ogImage: "",
  ogImageAlt: "",
  ogImageWidth: "",
  ogImageHeight: "",
  ogLocale: "",
  twitterCard: "summary_large_image",
  twitterSite: "",
  twitterCreator: "",
  twitterTitle: "",
  twitterDescription: "",
  twitterImage: "",
  twitterImageAlt: "",
};

export type Flavour = "html" | "next" | "nuxt" | "helmet" | "astro";

export const FLAVOURS: { value: Flavour; label: string; file: string }[] = [
  { value: "html", label: "Plain HTML", file: "head-tags.html" },
  { value: "next", label: "Next.js metadata", file: "metadata.ts" },
  { value: "nuxt", label: "Nuxt useHead", file: "head.ts" },
  { value: "helmet", label: "React Helmet", file: "Head.jsx" },
  { value: "astro", label: "Astro", file: "Head.astro" },
];

/** Values after auto-fill: Open Graph and Twitter fall back to the basic fields unless overridden. */
export function resolveFields(f: MetaFields): MetaFields {
  const t = (s: string) => s.trim();
  const ogTitle = t(f.ogTitle) || t(f.title);
  const ogDescription = t(f.ogDescription) || t(f.description);
  const ogImage = t(f.ogImage);
  return {
    ...f,
    title: t(f.title),
    description: t(f.description),
    canonical: t(f.canonical),
    ogTitle,
    ogDescription,
    ogUrl: t(f.ogUrl) || t(f.canonical),
    ogImage,
    ogImageAlt: t(f.ogImageAlt),
    twitterTitle: t(f.twitterTitle) || ogTitle,
    twitterDescription: t(f.twitterDescription) || ogDescription,
    twitterImage: t(f.twitterImage) || ogImage,
    twitterImageAlt: t(f.twitterImageAlt) || t(f.ogImageAlt),
  };
}

export function robotsContent(f: Pick<MetaFields, "noindex" | "nofollow" | "maxImagePreview" | "maxSnippet">): string {
  const parts: string[] = [];
  const snippet = f.maxSnippet.trim();
  const custom = f.noindex || f.nofollow || f.maxImagePreview !== "" || snippet !== "";
  if (!custom) return "";
  parts.push(f.noindex ? "noindex" : "index");
  parts.push(f.nofollow ? "nofollow" : "follow");
  if (f.maxImagePreview) parts.push(`max-image-preview:${f.maxImagePreview}`);
  if (snippet !== "" && /^-?\d+$/.test(snippet)) parts.push(`max-snippet:${snippet}`);
  return parts.join(", ");
}

export type HeadTag =
  | { t: "title"; text: string }
  | { t: "charset"; value: string }
  | { t: "meta"; attr: "name" | "property"; key: string; content: string }
  | { t: "link"; rel: string; href: string };

/** Ordered, de-duplicated tag list with every empty field omitted. */
export function buildTagList(fields: MetaFields): HeadTag[] {
  const f = resolveFields(fields);
  const tags: HeadTag[] = [];
  const name = (key: string, content: string) => {
    if (content.trim()) tags.push({ t: "meta", attr: "name", key, content: content.trim() });
  };
  const prop = (key: string, content: string) => {
    if (content.trim()) tags.push({ t: "meta", attr: "property", key, content: content.trim() });
  };
  if (f.charset) tags.push({ t: "charset", value: "utf-8" });
  if (f.viewport.trim()) name("viewport", f.viewport);
  if (f.title) tags.push({ t: "title", text: f.title });
  name("description", f.description);
  name("robots", robotsContent(f));
  name("author", f.author);
  name("theme-color", f.themeColor);
  if (f.canonical) tags.push({ t: "link", rel: "canonical", href: f.canonical });

  const hasOg = f.ogTitle || f.ogDescription || f.ogUrl || f.ogImage || f.siteName;
  if (hasOg) {
    prop("og:type", f.ogType);
    prop("og:site_name", f.siteName);
    prop("og:title", f.ogTitle);
    prop("og:description", f.ogDescription);
    prop("og:url", f.ogUrl);
    prop("og:locale", f.ogLocale);
    prop("og:image", f.ogImage);
    if (f.ogImage) {
      prop("og:image:alt", f.ogImageAlt);
      prop("og:image:width", f.ogImageWidth);
      prop("og:image:height", f.ogImageHeight);
    }
  }
  if (hasOg || f.twitterSite || f.twitterCreator) {
    name("twitter:card", f.twitterCard);
    name("twitter:site", f.twitterSite);
    name("twitter:creator", f.twitterCreator);
    name("twitter:title", f.twitterTitle);
    name("twitter:description", f.twitterDescription);
    name("twitter:image", f.twitterImage);
    if (f.twitterImage) name("twitter:image:alt", f.twitterImageAlt);
  }
  return tags;
}

/** Renders a JS value as source with unquoted identifier keys and double-quoted strings. */
export function toJsLiteral(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  const pad1 = "  ".repeat(indent + 1);
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean" || value === null) return String(value);
  if (Array.isArray(value)) {
    if (!value.length) return "[]";
    return `[\n${value.map((v) => `${pad1}${toJsLiteral(v, indent + 1)}`).join(",\n")},\n${pad}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (!entries.length) return "{}";
    const body = entries
      .map(([k, v]) => `${pad1}${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${toJsLiteral(v, indent + 1)}`)
      .join(",\n");
    return `{\n${body},\n${pad}}`;
  }
  return "undefined";
}

function nextMetadata(fields: MetaFields): string {
  const f = resolveFields(fields);
  const md: Record<string, unknown> = {};
  if (f.title) md.title = f.title;
  if (f.description) md.description = f.description;
  if (f.author) md.authors = [{ name: f.author }];
  if (f.canonical) md.alternates = { canonical: f.canonical };
  if (robotsContent(f)) {
    const r: Record<string, unknown> = { index: !f.noindex, follow: !f.nofollow };
    if (f.maxImagePreview) r["max-image-preview"] = f.maxImagePreview;
    if (/^-?\d+$/.test(f.maxSnippet.trim())) r["max-snippet"] = Number(f.maxSnippet.trim());
    md.robots = r;
  }
  const og: Record<string, unknown> = {};
  if (f.ogType) og.type = f.ogType;
  if (f.siteName) og.siteName = f.siteName;
  if (f.ogTitle) og.title = f.ogTitle;
  if (f.ogDescription) og.description = f.ogDescription;
  if (f.ogUrl) og.url = f.ogUrl;
  if (f.ogLocale) og.locale = f.ogLocale;
  if (f.ogImage) {
    const img: Record<string, unknown> = { url: f.ogImage };
    if (/^\d+$/.test(f.ogImageWidth)) img.width = Number(f.ogImageWidth);
    if (/^\d+$/.test(f.ogImageHeight)) img.height = Number(f.ogImageHeight);
    if (f.ogImageAlt) img.alt = f.ogImageAlt;
    og.images = [img];
  }
  if (Object.keys(og).length) md.openGraph = og;
  const tw: Record<string, unknown> = {};
  const tags = buildTagList(fields);
  if (tags.some((t) => t.t === "meta" && t.key === "twitter:card")) {
    tw.card = f.twitterCard;
    if (f.twitterSite) tw.site = f.twitterSite;
    if (f.twitterCreator) tw.creator = f.twitterCreator;
    if (f.twitterTitle) tw.title = f.twitterTitle;
    if (f.twitterDescription) tw.description = f.twitterDescription;
    if (f.twitterImage) tw.images = [f.twitterImage];
    md.twitter = tw;
  }
  let out = `import type { Metadata, Viewport } from "next";\n\nexport const metadata: Metadata = ${toJsLiteral(md)};\n`;
  const vp: Record<string, unknown> = {};
  if (f.viewport.trim()) {
    vp.width = "device-width";
    vp.initialScale = 1;
  }
  if (f.themeColor.trim()) vp.themeColor = f.themeColor.trim();
  if (Object.keys(vp).length) out += `\nexport const viewport: Viewport = ${toJsLiteral(vp)};\n`;
  if (f.lang.trim()) out += `\n// Set the language on the root layout: <html lang="${f.lang.trim()}">\n`;
  return out;
}

function nuxtHead(fields: MetaFields): string {
  const f = resolveFields(fields);
  const tags = buildTagList(fields);
  const meta: Record<string, string>[] = [];
  const link: Record<string, string>[] = [];
  let title = "";
  for (const t of tags) {
    if (t.t === "title") title = t.text;
    else if (t.t === "charset") meta.push({ charset: t.value });
    else if (t.t === "meta") meta.push({ [t.attr]: t.key, content: t.content });
    else link.push({ rel: t.rel, href: t.href });
  }
  const obj: Record<string, unknown> = {};
  if (f.lang.trim()) obj.htmlAttrs = { lang: f.lang.trim() };
  if (title) obj.title = title;
  if (meta.length) obj.meta = meta;
  if (link.length) obj.link = link;
  return `useHead(${toJsLiteral(obj)});\n`;
}

function renderHtml(tags: HeadTag[], mode: "html" | "astro" | "helmet"): string {
  const esc = (s: string) => (mode === "astro" ? s.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;") : s);
  const lines = tags.map((t) => {
    if (t.t === "title")
      return mode === "helmet" ? `<title>{${JSON.stringify(t.text)}}</title>` : `<title>${esc(escapeHtml(t.text))}</title>`;
    if (t.t === "charset") return `<meta charset="${t.value}" />`;
    if (t.t === "meta") return `<meta ${t.attr}="${t.key}" content="${esc(escapeAttr(t.content))}" />`;
    return `<link rel="${t.rel}" href="${esc(escapeAttr(t.href))}" />`;
  });
  return lines.join("\n");
}

/** Generates the head block in the chosen flavour. */
export function buildHeadTags(fields: MetaFields, flavour: Flavour = "html"): string {
  const tags = buildTagList(fields);
  const lang = resolveFields(fields).lang.trim();
  if (flavour === "next") return nextMetadata(fields);
  if (flavour === "nuxt") return nuxtHead(fields);
  if (flavour === "helmet") {
    const body = renderHtml(tags, "helmet")
      .split("\n")
      .filter(Boolean)
      .map((l) => `    ${l}`)
      .join("\n");
    const attrs = lang ? `\n      <html lang="${escapeAttr(lang)}" />` : "";
    return `import { Helmet } from "react-helmet-async";\n\nexport function Head() {\n  return (\n    <Helmet>${attrs}\n${body}\n    </Helmet>\n  );\n}\n`;
  }
  const html = renderHtml(tags, flavour === "astro" ? "astro" : "html");
  const note = lang
    ? `<!-- On your root element: <html lang="${escapeAttr(lang)}"> -->\n`
    : "";
  if (flavour === "astro") return `---\n// Paste inside <head> in src/layouts/Layout.astro\n---\n${note}${html}\n`;
  return `${note}${html}\n`;
}

/** Pixel width of the title at Google's desktop size. */
export function titlePx(title: string, measurer: Measurer = arialMeasurer): number {
  return Math.round(measureTextPx(title, `${LIMITS.serp.titleFontPx.desktop}px Arial, sans-serif`, measurer));
}

export function descPx(description: string, measurer: Measurer = arialMeasurer): number {
  return Math.round(measureTextPx(description, `${LIMITS.serp.descFontPx.desktop}px Arial, sans-serif`, measurer));
}

export function titleCase(text: string): string {
  const small = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "vs", "via"]);
  return text
    .split(/(\s+)/)
    .map((w, i, all) => {
      if (/^\s+$/.test(w) || !w) return w;
      const lower = w.toLowerCase();
      const first = i === 0;
      const last = all.slice(i + 1).every((x) => /^\s*$/.test(x));
      if (!first && !last && small.has(lower)) return lower;
      if (/[A-Z]{2,}/.test(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join("");
}

export function isHexColor(v: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v.trim());
}

/** Checks the form values and returns problems worth fixing before publishing. */
export function analyzeFields(fields: MetaFields, opts: { keyword?: string; measurer?: Measurer } = {}): Issue[] {
  const f = resolveFields(fields);
  const m = opts.measurer ?? arialMeasurer;
  const out: Issue[] = [];
  const add = (level: Issue["level"], path: string, message: string) => out.push({ level, path, message });
  if (!f.title) add("error", "title", "Add a title: it is the single most important tag.");
  else {
    const px = titlePx(f.title, m);
    if (px > LIMITS.serp.titlePx.desktop)
      add("warn", "title", `Title is ${px}px wide; Google cuts titles after about ${LIMITS.serp.titlePx.desktop}px.`);
    if (EMOJI_RE.test(f.title)) add("info", "title", "Emoji in a title can be dropped or rendered differently by Google.");
    if (/[<>{}|]/.test(f.title)) add("info", "title", "Special characters such as < > { } | are often rewritten in results.");
    const kw = opts.keyword?.trim().toLowerCase();
    if (kw) {
      const at = f.title.toLowerCase().indexOf(kw);
      if (at < 0) add("info", "title", `The keyword "${opts.keyword?.trim()}" is not in the title.`);
      else if (at > 20) add("info", "title", "Move the keyword closer to the start of the title.");
    }
  }
  if (!f.description) add("warn", "description", "No description: Google will choose text from the page.");
  else {
    const px = descPx(f.description, m);
    if (px > LIMITS.serp.descPx.desktop) add("warn", "description", `Description is ${px}px wide; it will be cut on desktop.`);
    if (EMOJI_RE.test(f.description)) add("info", "description", "Emoji in a description may not be shown.");
  }
  if (f.canonical && !isAbsoluteUrl(f.canonical)) add("error", "canonical", "Canonical URL must be absolute (https://...).");
  if (f.ogUrl && !isAbsoluteUrl(f.ogUrl)) add("error", "ogUrl", "og:url must be an absolute URL.");
  if (f.ogImage && !isAbsoluteUrl(f.ogImage)) add("error", "ogImage", "og:image must be an absolute URL; relative paths are ignored by social apps.");
  if (f.twitterImage && !isAbsoluteUrl(f.twitterImage)) add("error", "twitterImage", "twitter:image must be an absolute URL.");
  if (!f.ogImage) add("warn", "ogImage", "No og:image: links will show without a picture.");
  else if (!f.ogImageAlt) add("info", "ogImageAlt", "Add og:image:alt for accessibility.");
  if (f.twitterCard === "summary_large_image" && !f.twitterImage) add("warn", "twitterImage", "A summary_large_image card needs an image.");
  if (f.ogTitle.length > LIMITS.og.titleChars * 1.5) add("info", "ogTitle", "Very long og:title; Facebook and LinkedIn shorten it.");
  if (f.themeColor && !isHexColor(f.themeColor)) add("warn", "themeColor", "theme-color should be a hex colour like #0b5fff.");
  if (f.twitterSite && !/^@\w{1,15}$/.test(f.twitterSite)) add("warn", "twitterSite", "twitter:site should look like @handle.");
  if (f.twitterCreator && !/^@\w{1,15}$/.test(f.twitterCreator)) add("warn", "twitterCreator", "twitter:creator should look like @handle.");
  if (f.maxSnippet.trim() && !/^-?\d+$/.test(f.maxSnippet.trim())) add("warn", "maxSnippet", "max-snippet must be a number (-1 means no limit).");
  if (f.noindex) add("info", "noindex", "noindex tells search engines to keep this page out of results.");
  if (!f.viewport.trim()) add("warn", "viewport", "No viewport tag: the page will not be mobile friendly.");
  if (f.lang && !/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(f.lang.trim())) add("warn", "lang", "Language should be a code such as en or en-GB.");
  return out;
}

export interface ParsedTag {
  tag: "title" | "meta" | "link" | "html";
  attrs: Record<string, string>;
  text?: string;
}

export interface ParseResult {
  fields: Partial<MetaFields>;
  tags: ParsedTag[];
  issues: Issue[];
}

function parseAttrs(src: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const m of src.matchAll(re)) {
    const key = m[1].toLowerCase();
    if (!(key in attrs)) attrs[key] = unescapeHtml(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

/** Reads tags out of pasted HTML or a bare <head>; also reports duplicates and relative URLs. */
export function parseHeadHtml(html: string): ParseResult {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, "")
    .replace(/<body\b[\s\S]*$/i, "");
  const tags: ParsedTag[] = [];
  const htmlTag = /<html\b([^>]*)>/i.exec(cleaned);
  if (htmlTag) tags.push({ tag: "html", attrs: parseAttrs(htmlTag[1]) });
  for (const m of cleaned.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/gi)) {
    tags.push({ tag: "title", attrs: {}, text: unescapeHtml(m[1].replace(/\s+/g, " ").trim()) });
  }
  for (const m of cleaned.matchAll(/<(meta|link)\b([^>]*?)\/?>/gi)) {
    tags.push({ tag: m[1].toLowerCase() as "meta" | "link", attrs: parseAttrs(m[2]) });
  }

  const issues: Issue[] = [];
  const add = (level: Issue["level"], path: string, message: string) => issues.push({ level, path, message });
  const metas = tags.filter((t) => t.tag === "meta");
  const key = (t: ParsedTag) => (t.attrs.name ?? t.attrs.property ?? "").toLowerCase();
  const all = (k: string) => metas.filter((t) => key(t) === k);
  const first = (k: string) => all(k)[0]?.attrs.content ?? "";

  const f: Partial<MetaFields> = {};
  const titles = tags.filter((t) => t.tag === "title");
  if (titles[0]?.text) f.title = titles[0].text;
  if (first("description")) f.description = first("description");
  const canon = tags.filter((t) => t.tag === "link" && (t.attrs.rel ?? "").toLowerCase().split(/\s+/).includes("canonical"));
  if (canon[0]?.attrs.href) f.canonical = canon[0].attrs.href;
  const robots = metas.filter((t) => key(t) === "robots" || key(t) === "googlebot").map((t) => (t.attrs.content ?? "").toLowerCase());
  const robotsAll = robots.join(",");
  f.noindex = /\bnoindex\b|\bnone\b/.test(robotsAll);
  f.nofollow = /\bnofollow\b|\bnone\b/.test(robotsAll);
  const mip = /max-image-preview\s*:\s*(none|standard|large)/.exec(robotsAll);
  if (mip) f.maxImagePreview = mip[1] as MetaFields["maxImagePreview"];
  const ms = /max-snippet\s*:\s*(-?\d+)/.exec(robotsAll);
  if (ms) f.maxSnippet = ms[1];
  f.viewport = first("viewport");
  f.charset = metas.some((t) => "charset" in t.attrs);
  if (first("theme-color")) f.themeColor = first("theme-color");
  if (first("author")) f.author = first("author");
  const lang = tags.find((t) => t.tag === "html")?.attrs.lang;
  if (lang) f.lang = lang;
  const og = (k: string) => first(`og:${k}`);
  if (og("site_name")) f.siteName = og("site_name");
  if (og("type")) f.ogType = og("type");
  if (og("locale")) f.ogLocale = og("locale");
  if (og("image")) f.ogImage = og("image");
  if (og("image:alt")) f.ogImageAlt = og("image:alt");
  if (og("image:width")) f.ogImageWidth = og("image:width");
  if (og("image:height")) f.ogImageHeight = og("image:height");
  // Keep fields empty when they only repeat the basic value, so auto-fill stays on.
  if (og("title") && og("title") !== f.title) f.ogTitle = og("title");
  if (og("description") && og("description") !== f.description) f.ogDescription = og("description");
  if (og("url") && og("url") !== f.canonical) f.ogUrl = og("url");
  const card = first("twitter:card");
  if (card === "summary" || card === "summary_large_image") f.twitterCard = card;
  if (first("twitter:site")) f.twitterSite = first("twitter:site");
  if (first("twitter:creator")) f.twitterCreator = first("twitter:creator");
  const tt = first("twitter:title");
  const effOgTitle = f.ogTitle || f.title || "";
  if (tt && tt !== effOgTitle) f.twitterTitle = tt;
  const td = first("twitter:description");
  if (td && td !== (f.ogDescription || f.description || "")) f.twitterDescription = td;
  const ti = first("twitter:image");
  if (ti && ti !== f.ogImage) f.twitterImage = ti;
  if (first("twitter:image:alt") && first("twitter:image:alt") !== f.ogImageAlt) f.twitterImageAlt = first("twitter:image:alt");

  if (!tags.length) add("error", "html", "No tags found. Paste the page HTML or its <head> block.");
  if (titles.length > 1) add("error", "title", `${titles.length} <title> tags found; keep only one.`);
  if (canon.length > 1) {
    const distinct = new Set(canon.map((c) => c.attrs.href));
    add("error", "canonical", distinct.size > 1 ? `${canon.length} canonical links with different URLs; search engines may ignore them all.` : `${canon.length} duplicate canonical links; keep one.`);
  }
  if (all("description").length > 1) add("warn", "description", "More than one meta description.");
  if (robots.length > 1) add("warn", "robots", "More than one robots meta tag; the strictest value wins.");
  for (const k of ["og:title", "og:description", "og:url", "og:type", "twitter:card"]) {
    if (all(k).length > 1) add("warn", k, `Duplicate ${k} tags.`);
  }
  const hasOg = metas.some((t) => key(t).startsWith("og:"));
  if (hasOg && !og("image")) add("warn", "og:image", "Missing og:image.");
  if (hasOg && !og("title") && !f.title) add("warn", "og:title", "Missing og:title.");
  if (!hasOg) add("info", "og", "No Open Graph tags found.");
  if (f.canonical && !isAbsoluteUrl(f.canonical)) add("error", "canonical", "Canonical URL is relative; use an absolute URL.");
  if (og("url") && !isAbsoluteUrl(og("url"))) add("error", "og:url", "og:url is relative; use an absolute URL.");
  if (og("image") && !isAbsoluteUrl(og("image"))) add("error", "og:image", "og:image is relative; social apps need an absolute URL.");
  if (!f.title) add("warn", "title", "No <title> found.");
  if (!f.description) add("warn", "description", "No meta description found.");
  if (!f.viewport) add("warn", "viewport", "No viewport meta tag.");
  if (!f.charset && !metas.some((t) => (t.attrs["http-equiv"] ?? "").toLowerCase() === "content-type")) add("info", "charset", "No charset declaration.");
  if (f.noindex) add("warn", "robots", "This page is set to noindex.");
  return { fields: f, tags, issues };
}

export interface ImageVerdict {
  ratio: number;
  /** Relative difference from the 1.91:1 target. */
  ratioDiff: number;
  level: "ok" | "warn" | "error";
  messages: string[];
}

/** Judges an image for use as og:image from its pixel size and file size (bytes may be 0 if unknown). */
export function ogImageVerdict(width: number, height: number, bytes = 0): ImageVerdict {
  const messages: string[] = [];
  let level: ImageVerdict["level"] = "ok";
  const bump = (l: "warn" | "error") => {
    if (l === "error" || level === "ok") level = l;
  };
  if (!(width > 0) || !(height > 0)) return { ratio: 0, ratioDiff: 1, level: "error", messages: ["Image dimensions are unknown."] };
  const ratio = width / height;
  const ratioDiff = Math.abs(ratio - LIMITS.og.imageRatio) / LIMITS.og.imageRatio;
  if (width < 200 || height < 200) {
    bump("error");
    messages.push("Smaller than 200x200: Facebook will ignore the image.");
  } else if (width < LIMITS.og.imageMinWidth) {
    bump("warn");
    messages.push(`Narrower than ${LIMITS.og.imageMinWidth}px: it will show as a small thumbnail instead of a large card.`);
  } else if (width < 1200) {
    messages.push("Below the recommended 1200 x 630; may look soft on high-density screens.");
    bump("warn");
  }
  if (ratioDiff > 0.03) {
    if (Math.abs(ratio - 1) < 0.05) messages.push("Square image: fine for a summary card, but a large card will crop it to 1.91:1. Keep key content in the centre safe zone.");
    else messages.push(`Aspect ratio is ${ratio.toFixed(2)}:1, not 1.91:1; platforms will crop it.`);
    bump("warn");
  } else messages.push("Aspect ratio matches 1.91:1.");
  if (bytes > LIMITS.og.imageMaxBytes) {
    bump("warn");
    messages.push(`File is ${(bytes / 1048576).toFixed(1)} MB; X rejects images over 5 MB and others may time out.`);
  }
  return { ratio, ratioDiff, level, messages };
}

/** Centred square that survives a square crop of a wide image (for the safe-zone overlay). */
export function squareCropRect(width: number, height: number): { x: number; y: number; size: number } {
  const size = Math.min(width, height);
  return { x: (width - size) / 2, y: (height - size) / 2, size };
}
