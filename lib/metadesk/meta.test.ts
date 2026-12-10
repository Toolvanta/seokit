import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeFields,
  buildHeadTags,
  buildTagList,
  DEFAULT_META,
  ogImageVerdict,
  parseHeadHtml,
  robotsContent,
  squareCropRect,
  titleCase,
  toJsLiteral,
  type MetaFields,
} from "./meta.ts";
import { escapeAttr, escapeHtml, unescapeHtml } from "./util.ts";
import { decodeState, encodeState } from "./share.ts";

const base: MetaFields = {
  ...DEFAULT_META,
  title: 'Tom & Jerry "Best" <Cartoons>',
  description: "Watch & enjoy",
  canonical: "https://example.com/a",
  ogImage: "https://example.com/og.png",
};

test("escapeAttr / escapeHtml / unescapeHtml", () => {
  assert.equal(escapeAttr(`a"b<c>&d`), "a&quot;b&lt;c&gt;&amp;d");
  assert.equal(escapeHtml(`<b>&"`), '&lt;b&gt;&amp;"');
  assert.equal(unescapeHtml("a &amp; b &#39;c&#x27; &quot;"), `a & b 'c' "`);
});

test("buildHeadTags html escapes and omits empty fields", () => {
  const out = buildHeadTags(base, "html");
  assert.ok(out.includes("<title>Tom &amp; Jerry \"Best\" &lt;Cartoons&gt;</title>"));
  assert.ok(out.includes('content="Tom &amp; Jerry &quot;Best&quot; &lt;Cartoons&gt;"'));
  assert.ok(out.includes('<link rel="canonical" href="https://example.com/a" />'));
  assert.ok(!out.includes('content=""'));
  assert.ok(!out.includes("twitter:site"));
  assert.ok(!out.includes('name="author"'));
});

test("open graph and twitter auto-fill from basics, with override", () => {
  const tags = buildTagList({ ...base, ogTitle: "OG only" });
  const get = (k: string) => tags.find((t) => t.t === "meta" && t.key === k);
  assert.equal(get("og:title")?.t === "meta" && (get("og:title") as { content: string }).content, "OG only");
  assert.equal((get("twitter:title") as { content: string }).content, "OG only");
  assert.equal((get("og:url") as { content: string }).content, "https://example.com/a");
  assert.equal((get("twitter:image") as { content: string }).content, "https://example.com/og.png");
  assert.equal((get("twitter:card") as { content: string }).content, "summary_large_image");
});

test("empty form yields only defaults", () => {
  const out = buildHeadTags(DEFAULT_META, "html");
  assert.ok(out.includes('<meta charset="utf-8" />'));
  assert.ok(!out.includes("og:"));
  assert.ok(!out.includes("<title>"));
});

test("robots content", () => {
  assert.equal(robotsContent(DEFAULT_META), "");
  assert.equal(robotsContent({ ...DEFAULT_META, noindex: true }), "noindex, follow");
  assert.equal(
    robotsContent({ ...DEFAULT_META, maxImagePreview: "large", maxSnippet: "-1" }),
    "index, follow, max-image-preview:large, max-snippet:-1",
  );
});

test("flavours: next, nuxt, helmet, astro", () => {
  const next = buildHeadTags({ ...base, noindex: true, ogImageWidth: "1200", themeColor: "#fff" }, "next");
  assert.ok(next.includes("export const metadata: Metadata = {"));
  assert.ok(next.includes("canonical: \"https://example.com/a\""));
  assert.ok(next.includes("index: false"));
  assert.ok(next.includes("width: 1200"));
  assert.ok(next.includes("export const viewport"));
  const nuxt = buildHeadTags(base, "nuxt");
  assert.ok(nuxt.startsWith("useHead({"));
  assert.ok(nuxt.includes('name: "description"'));
  const helmet = buildHeadTags(base, "helmet");
  assert.ok(helmet.includes("<Helmet>"));
  assert.ok(helmet.includes("<title>{\"Tom & Jerry"));
  const astro = buildHeadTags({ ...base, title: "Curly {x}" }, "astro");
  assert.ok(astro.includes("&#123;x&#125;"));
});

test("toJsLiteral", () => {
  assert.equal(toJsLiteral({ a: 1, "b-c": [true] }), '{\n  a: 1,\n  "b-c": [\n    true,\n  ],\n}');
});

test("analyzeFields flags relative urls and missing image", () => {
  const issues = analyzeFields({ ...DEFAULT_META, title: "Hi", canonical: "/x", ogImage: "/img.png", ogUrl: "x" });
  const paths = issues.map((i) => i.path);
  assert.ok(paths.includes("canonical"));
  assert.ok(paths.includes("ogImage"));
  assert.ok(paths.includes("ogUrl"));
  assert.ok(issues.some((i) => i.path === "description"));
});

test("analyzeFields title width, emoji and keyword", () => {
  const long = "W".repeat(40);
  const issues = analyzeFields({ ...DEFAULT_META, title: `${long} 🚀 buy shoes` }, { keyword: "shoes" });
  assert.ok(issues.some((i) => i.path === "title" && /px/.test(i.message)));
  assert.ok(issues.some((i) => /Emoji/.test(i.message)));
  assert.ok(issues.some((i) => /closer to the start/.test(i.message)));
});

test("parseHeadHtml fills fields and finds conflicts", () => {
  const html = `<!doctype html><html lang="en-GB"><head>
    <meta charset="utf-8">
    <title>Hello &amp; welcome</title>
    <title>Second</title>
    <meta name="description" content="A page">
    <meta name='robots' content='noindex, max-image-preview:large'>
    <link rel="canonical" href="https://a.com/x"><link rel="canonical" href="https://a.com/y">
    <meta property="og:title" content="Hello &amp; welcome">
    <meta property="og:url" content="/relative">
    <meta property="twitter:card" content="summary">
    <meta name="twitter:card" content="summary">
    <script>var x = '<meta name="description" content="no">';</script>
    </head><body><meta name="description" content="body"></body></html>`;
  const r = parseHeadHtml(html);
  assert.equal(r.fields.title, "Hello & welcome");
  assert.equal(r.fields.lang, "en-GB");
  assert.equal(r.fields.noindex, true);
  assert.equal(r.fields.maxImagePreview, "large");
  assert.equal(r.fields.ogTitle, undefined);
  assert.equal(r.fields.canonical, "https://a.com/x");
  const msgs = r.issues.map((i) => i.message).join("|");
  assert.match(msgs, /2 <title> tags/);
  assert.match(msgs, /canonical links with different URLs/);
  assert.match(msgs, /og:url is relative/);
  assert.match(msgs, /Missing og:image/);
  assert.equal(r.tags.filter((t) => t.attrs.name === "description").length, 1);
});

test("parseHeadHtml empty input", () => {
  const r = parseHeadHtml("   ");
  assert.equal(r.issues[0].level, "error");
});

test("ogImageVerdict", () => {
  assert.equal(ogImageVerdict(1200, 630).level, "ok");
  assert.equal(ogImageVerdict(150, 150).level, "error");
  const sq = ogImageVerdict(1000, 1000);
  assert.equal(sq.level, "warn");
  assert.match(sq.messages.join(" "), /Square/);
  assert.match(ogImageVerdict(1200, 630, 6 * 1048576).messages.join(" "), /5 MB/);
  assert.equal(ogImageVerdict(0, 0).level, "error");
  assert.deepEqual(squareCropRect(1200, 630), { x: 285, y: 0, size: 630 });
});

test("titleCase keeps small words lower", () => {
  assert.equal(titleCase("the best of SEO tools for a site"), "The Best of SEO Tools for a Site");
});

test("share state round trip with unicode", () => {
  const s = encodeState({ a: "اردو ✓", b: 1 });
  assert.deepEqual(decodeState(s), { a: "اردو ✓", b: 1 });
  assert.equal(decodeState("%%%"), null);
});
