/**
 * Platform limits in one place. Update `lastVerified` whenever the numbers are re-checked.
 * Pixel widths are for Arial/Roboto-like fonts as used on Google results pages.
 */
export const LIMITS = {
  lastVerified: "2026-12-03",
  serp: {
    titlePx: { desktop: 580, mobile: 580 },
    titleFontPx: { desktop: 20, mobile: 20 },
    descPx: { desktop: 920, mobile: 680 },
    descFontPx: { desktop: 14, mobile: 14 },
    titleCharsSoft: 60,
    descCharsMin: 70,
    descCharsMax: 160,
  },
  og: {
    titleChars: 60,
    descChars: 200,
    imageRatio: 1.91,
    imageRecommended: { width: 1200, height: 630 },
    imageMinWidth: 600,
    imageMaxBytes: 5 * 1024 * 1024,
  },
  twitter: { titleChars: 70, descChars: 200, imageMaxBytes: 5 * 1024 * 1024 },
  manifest: { shortNameMax: 12 },
} as const;

export type Band = "empty" | "short" | "good" | "near" | "over";

/** Colour band for a measured length against a maximum (and optional minimum). */
export function bandFor(value: number, max: number, min = 0): Band {
  if (value <= 0) return "empty";
  if (value > max) return "over";
  if (value < min) return "short";
  if (value > max * 0.92) return "near";
  return "good";
}
