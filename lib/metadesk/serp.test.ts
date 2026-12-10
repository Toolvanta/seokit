import { test } from "node:test";
import assert from "node:assert/strict";
import {
  arialMeasurer,
  boldQueryTerms,
  bulkCheck,
  formatSerpUrl,
  measureTextPx,
  snippetMetrics,
  truncateToPx,
  type Measurer,
} from "./serp.ts";
import { bandFor } from "./limits.ts";
import { csvToRecords, parseCsv, toCsv } from "./csv.ts";

const fixed: Measurer = (text) => Array.from(text).length * 10;

test("measureTextPx uses injected measurer", () => {
  assert.equal(measureTextPx("abcd", "20px Arial", fixed), 40);
  assert.equal(measureTextPx("", "20px Arial", fixed), 0);
});

test("arial metrics are close to known widths", () => {
  // "Hello" at 20px: H722 e556 l222 l222 o556 = 2278 -> 45.56px
  assert.ok(Math.abs(arialMeasurer("Hello", "20px Arial") - 45.56) < 0.01);
  assert.equal(arialMeasurer("", "20px Arial"), 0);
  // CJK is one em wide, so RTL/CJK text is not under-measured.
  assert.equal(arialMeasurer("你好", "20px Arial"), 40);
  assert.ok(arialMeasurer("اردو", "20px Arial") > 20);
});

test("truncateToPx leaves short text alone and cuts at a word", () => {
  const same = truncateToPx("short", 100, "x", fixed);
  assert.equal(same.truncated, false);
  assert.equal(same.text, "short");
  const t = truncateToPx("one two three four five", 120, "x", fixed);
  assert.equal(t.truncated, true);
  assert.ok(t.text.endsWith("…"));
  assert.ok(fixed(t.text, "x") <= 120);
  assert.equal(t.visible, "one two");
  assert.equal(t.hidden, "three four five");
});

test("truncateToPx handles no-space strings and emoji", () => {
  const t = truncateToPx("abcdefghijklmnopqrstuvwxyz", 85, "x", fixed);
  assert.equal(t.text, "abcdefg…");
  const e = truncateToPx("😀😀😀😀😀", 35, "x", fixed);
  assert.equal(Array.from(e.text).length, 3);
});

test("formatSerpUrl builds breadcrumbs", () => {
  const u = formatSerpUrl("https://www.example.com/blog/my-post/");
  assert.equal(u.text, "https://www.example.com › blog › my-post");
  assert.equal(u.host, "example.com");
  assert.equal(formatSerpUrl("example.com/a%20b").segments[0], "a b");
  assert.equal(formatSerpUrl("").text, "");
  assert.equal(formatSerpUrl("http://").valid, false);
});

test("boldQueryTerms", () => {
  const parts = boldQueryTerms("Free SEO tools for seo fans", "seo tools");
  assert.deepEqual(
    parts.filter((p) => p.bold).map((p) => p.text),
    ["SEO", "tools", "seo"],
  );
  assert.equal(parts.map((p) => p.text).join(""), "Free SEO tools for seo fans");
  assert.deepEqual(boldQueryTerms("abc", ""), [{ text: "abc", bold: false }]);
  assert.deepEqual(boldQueryTerms("a (b) c", "(b"), [
    { text: "a ", bold: false },
    { text: "(b", bold: true },
    { text: ") c", bold: false },
  ]);
});

test("snippetMetrics device limits differ", () => {
  const d = "word ".repeat(40).trim();
  const desk = snippetMetrics("T", d, "desktop");
  const mob = snippetMetrics("T", d, "mobile");
  assert.equal(desk.descChars, d.length);
  assert.ok(mob.description.truncated);
  assert.ok(mob.description.text.length < desk.description.text.length || !desk.description.truncated);
});

test("bulkCheck flags problems", () => {
  const res = bulkCheck([
    { url: "https://a.com/1", title: "Same title for two pages here", description: "x".repeat(100) },
    { url: "https://a.com/2", title: "Same title for two pages here", description: "" },
    { url: "/rel", title: "", description: "y".repeat(100) },
    { url: "https://a.com/4", title: "W".repeat(60), description: "z".repeat(400) },
  ]);
  assert.equal(res[0].pass, false);
  assert.ok(res[0].issues.includes("Duplicate title"));
  assert.ok(res[1].issues.includes("Missing description"));
  assert.ok(res[2].issues.includes("Missing title"));
  assert.ok(res[2].issues.includes("URL is not absolute"));
  assert.ok(res[3].issues.some((i) => i.startsWith("Title too long")));
  assert.ok(res[3].issues.some((i) => i.startsWith("Description too long")));
  const ok = bulkCheck([{ url: "https://a.com", title: "A decent title for a page", description: "d".repeat(100) }]);
  assert.equal(ok[0].pass, true);
});

test("bandFor", () => {
  assert.equal(bandFor(0, 100), "empty");
  assert.equal(bandFor(10, 100, 30), "short");
  assert.equal(bandFor(50, 100, 30), "good");
  assert.equal(bandFor(95, 100), "near");
  assert.equal(bandFor(101, 100), "over");
});

test("csv parse / write", () => {
  const rows = parseCsv('url,title,description\r\nhttps://a.com,"Hello, ""World""","line1\nline2"\r\n');
  assert.equal(rows.length, 2);
  assert.equal(rows[1][1], 'Hello, "World"');
  assert.equal(rows[1][2], "line1\nline2");
  const recs = csvToRecords(rows, ["url", "title", "description"]);
  assert.equal(recs[0].title, 'Hello, "World"');
  assert.deepEqual(csvToRecords([["a", "b", "c"]], ["url", "title", "description"]), [{ url: "a", title: "b", description: "c" }]);
  assert.equal(toCsv([["a,b", '"q"', "=1+1", 5]]), `"a,b","""q""",'=1+1,5`);
  assert.equal(parseCsv("a;b\n1;2")[1][1], "2");
});
