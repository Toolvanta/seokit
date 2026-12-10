import { LIMITS } from "./limits.ts";

/** Measures the rendered width of `text` in CSS pixels for a CSS `font` string like "20px Arial". */
export type Measurer = (text: string, font: string) => number;

// Arial advance widths per 1000 em for printable ASCII (0x20..0x7e).
const ARIAL = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556,
  556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

function fontSize(font: string): number {
  const m = /(\d+(?:\.\d+)?)px/.exec(font);
  return m ? parseFloat(m[1]) : 16;
}

/** Wide characters (CJK, emoji, fullwidth forms) take roughly one em. */
function isWide(cp: number): boolean {
  return (
    (cp >= 0x1100 && cp <= 0x11ff) ||
    (cp >= 0x2e80 && cp <= 0xa4cf) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xfe30 && cp <= 0xfe6f) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    (cp >= 0x1f000 && cp <= 0x1faff) ||
    (cp >= 0x20000 && cp <= 0x3fffd)
  );
}

/** Deterministic Arial-metrics estimate; used on the server, in tests and as a canvas fallback. */
export const arialMeasurer: Measurer = (text, font) => {
  let units = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp >= 0x20 && cp <= 0x7e) units += ARIAL[cp - 0x20];
    else if (cp === 0x200d || (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0x300 && cp <= 0x36f)) units += 0;
    else if (isWide(cp)) units += 1000;
    else if (cp >= 0x600 && cp <= 0x6ff) units += 560;
    else units += 556;
  }
  return (units * fontSize(font)) / 1000;
};

/** Real text metrics from a canvas (browser only). Returns null when canvas is unavailable. */
export function canvasMeasurer(): Measurer | null {
  if (typeof document === "undefined") return null;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return null;
  return (text, font) => {
    ctx.font = font;
    return ctx.measureText(text).width;
  };
}

export function measureTextPx(text: string, font: string, measurer: Measurer = arialMeasurer): number {
  return text ? measurer(text, font) : 0;
}

export interface Truncation {
  /** Text as shown (with an ellipsis when cut). */
  text: string;
  truncated: boolean;
  /** Full width in px before truncation. */
  px: number;
  /** The part that stays visible, without the ellipsis. */
  visible: string;
  /** The part that Google would cut. */
  hidden: string;
}

/** Cuts `text` to fit `maxPx`, preferring a word boundary, and appends an ellipsis. */
export function truncateToPx(
  text: string,
  maxPx: number,
  font: string,
  measurer: Measurer = arialMeasurer,
): Truncation {
  const px = measureTextPx(text, font, measurer);
  if (px <= maxPx) return { text, truncated: false, px, visible: text, hidden: "" };
  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const w = measureTextPx(chars.slice(0, mid).join("").trimEnd() + "…", font, measurer);
    if (w <= maxPx) lo = mid;
    else hi = mid - 1;
  }
  let visible = chars.slice(0, lo).join("");
  const lastSpace = visible.lastIndexOf(" ");
  if (lastSpace > visible.length * 0.6 && chars[lo] !== " ") visible = visible.slice(0, lastSpace);
  visible = visible.trimEnd();
  return { text: visible + "…", truncated: true, px, visible, hidden: text.slice(visible.length).trimStart() };
}

export interface SerpUrl {
  host: string;
  origin: string;
  segments: string[];
  /** "https://example.com › blog › post" */
  text: string;
  valid: boolean;
}

/** Breadcrumb-style URL as shown in Google results. */
export function formatSerpUrl(input: string): SerpUrl {
  const raw = input.trim();
  if (!raw) return { host: "", origin: "", segments: [], text: "", valid: false };
  let u: URL | null = null;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    u = null;
  }
  if (!u || !u.hostname) return { host: raw, origin: raw, segments: [], text: raw, valid: false };
  const segments = u.pathname
    .split("/")
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
  const origin = `${u.protocol}//${u.hostname}`;
  const host = u.hostname.replace(/^www\./, "");
  return { host, origin, segments, text: [origin, ...segments].join(" › "), valid: true };
}

export interface TextPart {
  text: string;
  bold: boolean;
}

/** Splits text into plain / bold parts, bolding any query term (case-insensitive). */
export function boldQueryTerms(text: string, query: string): TextPart[] {
  const terms = Array.from(new Set(query.split(/\s+/).map((t) => t.trim()).filter(Boolean)))
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!text) return [];
  if (!terms.length) return [{ text, bold: false }];
  const re = new RegExp(`(${terms.join("|")})`, "giu");
  const parts: TextPart[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (m[0].length === 0) continue;
    if (i > last) parts.push({ text: text.slice(last, i), bold: false });
    parts.push({ text: m[0], bold: true });
    last = i + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), bold: false });
  return parts;
}

export type Device = "desktop" | "mobile";

export interface SnippetMetrics {
  titlePx: number;
  titleChars: number;
  descPx: number;
  descChars: number;
  title: Truncation;
  description: Truncation;
}

export function snippetMetrics(
  title: string,
  description: string,
  device: Device,
  measurer: Measurer = arialMeasurer,
  override: { titlePx?: number; descPx?: number } = {},
): SnippetMetrics {
  const s = LIMITS.serp;
  const tFont = `${s.titleFontPx[device]}px Arial, sans-serif`;
  const dFont = `${s.descFontPx[device]}px Arial, sans-serif`;
  const t = truncateToPx(title, override.titlePx ?? s.titlePx[device], tFont, measurer);
  const d = truncateToPx(description, override.descPx ?? s.descPx[device], dFont, measurer);
  return {
    titlePx: Math.round(t.px),
    titleChars: Array.from(title).length,
    descPx: Math.round(d.px),
    descChars: Array.from(description).length,
    title: t,
    description: d,
  };
}

export interface BulkRow {
  url: string;
  title: string;
  description: string;
}

export interface BulkResult extends BulkRow {
  titlePx: number;
  titleChars: number;
  descPx: number;
  descChars: number;
  issues: string[];
  pass: boolean;
}

/** Checks many pages at once: lengths in px/chars, missing fields, duplicates. */
export function bulkCheck(rows: BulkRow[], device: Device = "desktop", measurer: Measurer = arialMeasurer): BulkResult[] {
  const s = LIMITS.serp;
  const count = (key: "title" | "description") => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const k = r[key].trim().toLowerCase();
      if (k) m.set(k, (m.get(k) ?? 0) + 1);
    }
    return m;
  };
  const titles = count("title");
  const descs = count("description");
  return rows.map((r) => {
    const m = snippetMetrics(r.title.trim(), r.description.trim(), device, measurer);
    const issues: string[] = [];
    if (!r.title.trim()) issues.push("Missing title");
    else {
      if (m.title.truncated) issues.push(`Title too long (${m.titlePx}px > ${s.titlePx[device]}px)`);
      if (m.titleChars < 20) issues.push("Title very short (< 20 characters)");
      if ((titles.get(r.title.trim().toLowerCase()) ?? 0) > 1) issues.push("Duplicate title");
    }
    if (!r.description.trim()) issues.push("Missing description");
    else {
      if (m.description.truncated) issues.push(`Description too long (${m.descPx}px > ${s.descPx[device]}px)`);
      if (m.descChars < s.descCharsMin) issues.push(`Description short (< ${s.descCharsMin} characters)`);
      if ((descs.get(r.description.trim().toLowerCase()) ?? 0) > 1) issues.push("Duplicate description");
    }
    if (r.url && !/^https?:\/\//i.test(r.url.trim())) issues.push("URL is not absolute");
    return { ...r, titlePx: m.titlePx, titleChars: m.titleChars, descPx: m.descPx, descChars: m.descChars, issues, pass: issues.length === 0 };
  });
}
