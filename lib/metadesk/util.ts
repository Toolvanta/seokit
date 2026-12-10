export type Level = "error" | "warn" | "info" | "ok";
export interface Issue {
  level: Level;
  message: string;
  /** Field key or JSON path the issue is about. */
  path?: string;
}

/** Escapes a value for a double-quoted HTML attribute. */
export function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Escapes text placed between tags. */
export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Escapes text for XML (sitemaps). */
export function escapeXml(value: string): string {
  return escapeAttr(value).replace(/'/g, "&apos;");
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Decodes the entities that commonly appear in pasted HTML attributes. */
export function unescapeHtml(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, body: string) => {
    if (body[0] === "#") {
      const code = body[1].toLowerCase() === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      try {
        return String.fromCodePoint(code);
      } catch {
        return m;
      }
    }
    return NAMED[body.toLowerCase()] ?? m;
  });
}

/** True for absolute http(s) URLs. */
export function isAbsoluteUrl(value: string): boolean {
  if (!/^https?:\/\//i.test(value.trim())) return false;
  try {
    const u = new URL(value.trim());
    return u.hostname.length > 0;
  } catch {
    return false;
  }
}

export function codePointLength(value: string): number {
  return Array.from(value).length;
}

/** Splits on newlines/commas and drops blanks. */
export function splitList(value: string, commas = true): string[] {
  return value
    .split(commas ? /[\n,]+/ : /\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const EMOJI_RE = /\p{Extended_Pictographic}/u;
