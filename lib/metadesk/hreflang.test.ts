import { test } from "node:test";
import assert from "node:assert/strict";
import {
  extractAlternates,
  LANGUAGES,
  normalizeHreflang,
  parseGroupCsv,
  parsePages,
  reciprocityMatrix,
  REGIONS,
  toHttpHeader,
  toLinkTags,
  toMultiSitemap,
  toMultiTags,
  toSitemapXml,
  validateSet,
} from "./hreflang.ts";

const rows = [
  { code: "en-gb", url: "https://example.com/uk/" },
  { code: "EN_us", url: "https://example.com/us/" },
  { code: "x-default", url: "https://example.com/" },
];

test("code lists are bundled", () => {
  assert.ok(LANGUAGES.length > 175);
  assert.ok(REGIONS.length > 245);
  assert.ok(LANGUAGES.some(([c, n]) => c === "ur" && n === "Urdu"));
  assert.ok(REGIONS.some(([c]) => c === "PK"));
});

test("normalizeHreflang fixes case and accepts scripts", () => {
  assert.deepEqual(normalizeHreflang("en-gb").code, "en-GB");
  assert.equal(normalizeHreflang("EN_us").code, "en-US");
  assert.equal(normalizeHreflang("zh-hant-tw").code, "zh-Hant-TW");
  assert.equal(normalizeHreflang("sr-latn").code, "sr-Latn");
  assert.equal(normalizeHreflang("X-Default").code, "x-default");
  assert.equal(normalizeHreflang("ur-PK").ok, true);
  assert.equal(normalizeHreflang("en").warnings.length, 0);
});

test("normalizeHreflang suggests fixes", () => {
  const uk = normalizeHreflang("en-UK");
  assert.equal(uk.ok, false);
  assert.equal(uk.suggestion, "en-GB");
  const jp = normalizeHreflang("jp");
  assert.equal(jp.ok, false);
  assert.equal(jp.suggestion, "ja");
  const region = normalizeHreflang("us");
  assert.equal(region.ok, false);
  assert.match(region.errors[0], /country code, not a language/);
  assert.equal(region.suggestion, "en-US");
  assert.equal(normalizeHreflang("").ok, false);
  assert.equal(normalizeHreflang("english").ok, false);
  assert.equal(normalizeHreflang("en-XX").ok, false);
  assert.equal(normalizeHreflang("en-GB-US").ok, false);
  assert.equal(normalizeHreflang("en-US-Latn").ok, false);
  assert.equal(normalizeHreflang("-US").ok, false);
});

test("validateSet reports problems", () => {
  const issues = validateSet(
    [
      { code: "en-UK", url: "/relative" },
      { code: "en-gb", url: "http://example.org/a" },
      { code: "EN-GB", url: "https://example.com/b/" },
      { code: "fr", url: "https://example.com/fr" },
    ],
    { selfUrl: "https://example.com/zz/" },
  );
  const m = issues.map((i) => i.message).join("\n");
  assert.match(m, /Row 1: "UK" is not a valid region/);
  assert.match(m, /URL must be absolute/);
  assert.match(m, /used twice/);
  assert.match(m, /No x-default/);
  assert.match(m, /Missing self-reference/);
  assert.match(m, /Mixed http and https/);
  assert.match(m, /Trailing slashes are inconsistent/);
});

test("validateSet is clean for a good set", () => {
  const issues = validateSet(rows, { selfUrl: "https://example.com/us/" });
  assert.deepEqual(issues.filter((i) => i.level === "error" || i.level === "warn").map((i) => i.message), []);
  assert.match(validateSet([]).map((i) => i.message)[0], /at least two/);
});

test("toLinkTags normalises codes and escapes", () => {
  const out = toLinkTags([...rows, { code: "xx", url: "https://bad" }, { code: "fr", url: "https://example.com/?a=1&b=\"2\"" }]);
  assert.equal(out.split("\n").length, 4);
  assert.ok(out.includes('hreflang="en-GB" href="https://example.com/uk/"'));
  assert.ok(out.includes("a=1&amp;b=&quot;2&quot;"));
  assert.ok(!out.includes('hreflang="xx"'));
});

test("toSitemapXml lists all alternates per url, once", () => {
  const xml = toSitemapXml(rows);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.equal((xml.match(/<url>/g) ?? []).length, 2);
  assert.equal((xml.match(/xhtml:link/g) ?? []).length, 6);
  assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.equal(toSitemapXml([]), "");
});

test("toHttpHeader", () => {
  assert.equal(
    toHttpHeader(rows.slice(0, 2)),
    'Link: <https://example.com/uk/>; rel="alternate"; hreflang="en-GB", <https://example.com/us/>; rel="alternate"; hreflang="en-US"',
  );
});

test("multi page csv to sitemap and tags", () => {
  const csv = "group,lang,url\nhome,en,https://a.com/\nhome,fr,https://a.com/fr/\nabout,en,https://a.com/about\nabout,fr,https://a.com/fr/a-propos";
  const g = parseGroupCsv(csv);
  assert.equal(g.length, 4);
  const xml = toMultiSitemap(g);
  assert.equal((xml.match(/<url>/g) ?? []).length, 4);
  const tags = toMultiTags(g);
  assert.equal(tags.length, 2);
  assert.equal(tags[0].group, "home");
  assert.equal(tags[0].tags.split("\n").length, 2);
});

test("extractAlternates from html and link header", () => {
  const html = `<link rel="alternate" hreflang="en" href="https://a.com/en/"><link href='https://a.com/fr/' hreflang='fr' rel='alternate'><link rel="canonical" href="https://a.com/en/">`;
  assert.deepEqual(extractAlternates(html), [
    { code: "en", url: "https://a.com/en/" },
    { code: "fr", url: "https://a.com/fr/" },
  ]);
  assert.deepEqual(extractAlternates('Link: <https://a.com/de>; rel="alternate"; hreflang="de"'), [{ code: "de", url: "https://a.com/de" }]);
});

test("reciprocityMatrix finds missing return links", () => {
  const text = `# https://a.com/en/
<link rel="alternate" hreflang="en" href="https://a.com/en/">
<link rel="alternate" hreflang="fr" href="https://a.com/fr/">
<link rel="alternate" hreflang="de" href="https://a.com/de/">
# https://a.com/fr/
<link rel="alternate" hreflang="fr" href="https://a.com/fr/">
# https://a.com/de/
<link rel="alternate" hreflang="de" href="https://a.com/de/">
<link rel="alternate" hreflang="en" href="https://a.com/en/">`;
  const pages = parsePages(text);
  assert.equal(pages.length, 3);
  const r = reciprocityMatrix(pages);
  assert.deepEqual(r.missing, [{ from: "https://a.com/en/", to: "https://a.com/fr/" }]);
  assert.deepEqual(r.selfMissing, []);
  assert.deepEqual(r.matrix, [
    [true, true, true],
    [false, true, false],
    [true, false, true],
  ]);
  const p2 = reciprocityMatrix([{ url: "https://a.com/x", alternates: [{ code: "fr", url: "https://a.com/y" }] }]);
  assert.deepEqual(p2.selfMissing, ["https://a.com/x"]);
  assert.deepEqual(p2.notProvided, ["https://a.com/y"]);
});
