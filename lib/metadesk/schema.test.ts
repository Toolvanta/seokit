import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSchema,
  clean,
  composeGraph,
  escapeForScript,
  expandDays,
  extractJsonLd,
  isCurrencyCode,
  isIsoDate,
  isIsoDuration,
  parseQaText,
  SCHEMA_TYPES,
  toScriptTag,
  validateSchema,
  type Obj,
} from "./schema.ts";

const msgs = (o: unknown) => validateSchema(o).map((i) => `${i.level}:${i.message}`).join("\n");

test("clean removes empty values and keeps nested arrays", () => {
  assert.deepEqual(clean({ a: "", b: " x ", c: [], d: { e: "" }, f: [[1, 2], []], g: 0, h: false }), { b: "x", f: [[1, 2]], g: 0, h: false });
});

test("every type builds from empty data without throwing and has a type", () => {
  for (const t of SCHEMA_TYPES) {
    const o = buildSchema(t.id, {});
    assert.equal(o["@context"], "https://schema.org");
    assert.ok(typeof o["@type"] === "string", t.id);
  }
  assert.equal(SCHEMA_TYPES.length, 14);
});

test("article", () => {
  const o = buildSchema("article", {
    articleType: "BlogPosting",
    headline: "Hello",
    image: "https://a.com/1.jpg\nhttps://a.com/2.jpg",
    datePublished: "2026-12-03",
    authorName: "Sam",
    publisherName: "Acme",
    publisherLogo: "https://a.com/logo.png",
    url: "https://a.com/post",
  });
  assert.equal(o["@type"], "BlogPosting");
  assert.deepEqual(o.image, ["https://a.com/1.jpg", "https://a.com/2.jpg"]);
  assert.deepEqual(o.author, { "@type": "Person", name: "Sam" });
  assert.deepEqual((o.publisher as Obj).logo, { "@type": "ImageObject", url: "https://a.com/logo.png" });
  assert.equal(o.description, undefined);
});

test("article uses @id references", () => {
  const o = buildSchema("article", { headline: "x", publisherRef: "https://a.com/#org", authorRef: "https://a.com/#me", id: "https://a.com/post#article" });
  assert.deepEqual(o.publisher, { "@id": "https://a.com/#org" });
  assert.deepEqual(o.author, { "@id": "https://a.com/#me" });
  assert.equal(o["@id"], "https://a.com/post#article");
});

test("product with offer and rating", () => {
  const o = buildSchema("product", {
    name: "Shoe",
    price: "49.99",
    currency: "usd",
    availability: "InStock",
    ratingValue: "4.5",
    reviewCount: "10",
    brand: "Acme",
  });
  assert.deepEqual(o.offers, { "@type": "Offer", price: "49.99", priceCurrency: "USD", availability: "https://schema.org/InStock" });
  assert.deepEqual(o.aggregateRating, { "@type": "AggregateRating", ratingValue: 4.5, reviewCount: 10 });
  assert.deepEqual(validateSchema(o).filter((i) => i.level === "error"), []);
});

test("faq and howto repeatable items", () => {
  const faq = buildSchema("faq", { faqs: [{ name: "Q1?", text: "A1" }, { name: "", text: "" }] });
  assert.equal((faq.mainEntity as Obj[]).length, 1);
  const how = buildSchema("howto", { name: "Do it", steps: [{ name: "One", text: "Go", url: "", image: "" }], supplies: "a\nb" });
  assert.equal((how.step as Obj[]).length, 1);
  assert.equal((how.supply as Obj[]).length, 2);
});

test("local business hours expand ranges and wrap the week", () => {
  assert.deepEqual(expandDays("Monday", "Wednesday"), ["Monday", "Tuesday", "Wednesday"]);
  assert.deepEqual(expandDays("Saturday", "Monday"), ["Saturday", "Sunday", "Monday"]);
  assert.deepEqual(expandDays("Friday", ""), ["Friday"]);
  const o = buildSchema("localbusiness", {
    name: "Cafe",
    businessType: "CafeOrCoffeeShop",
    street: "1 Main St",
    city: "Lahore",
    hours: [{ from: "Monday", to: "Friday", opens: "09:00", closes: "17:00" }, { from: "", to: "", opens: "", closes: "" }],
    lat: "31.5",
    lng: "74.3",
  });
  assert.equal(o["@type"], "CafeOrCoffeeShop");
  assert.equal((o.openingHoursSpecification as Obj[]).length, 1);
  assert.deepEqual((o.geo as Obj).latitude, 31.5);
});

test("breadcrumb positions, website search action, job salary, event location", () => {
  const b = buildSchema("breadcrumb", { crumbs: [{ name: "Home", url: "https://a.com" }, { name: "Blog", url: "" }] });
  assert.deepEqual((b.itemListElement as Obj[]).map((i) => i.position), [1, 2]);
  const w = buildSchema("website", { name: "A", url: "https://a.com", searchUrl: "https://a.com/?q={search_term_string}" });
  assert.equal((w.potentialAction as Obj)["query-input"], "required name=search_term_string");
  const j = buildSchema("job", { title: "Dev", company: "Acme", salaryMin: "50000", salaryCurrency: "usd", salaryUnit: "YEAR" });
  assert.equal(((j.baseSalary as Obj).value as Obj).minValue, 50000);
  const e = buildSchema("event", { name: "Meetup", onlineUrl: "https://a.com/live", venue: "Hall" });
  assert.equal((e.location as Obj[]).length, 2);
});

test("validator: missing required and recommended", () => {
  const out = msgs({ "@context": "https://schema.org", "@type": "Product" });
  assert.match(out, /error:Missing required property "name"/);
  assert.match(out, /error:Missing required property "offers" or "review" or "aggregateRating"/);
  assert.match(out, /warn:Recommended property "image"/);
  assert.match(msgs({ "@type": "Article" }), /Missing "@context"/);
  assert.match(msgs({ "@context": "https://schema.org" }), /Missing "@type"/);
  assert.match(msgs({ "@context": "https://schema.org", "@type": "Gizmo" }), /no rules in this checker/);
  assert.match(msgs("x"), /must be an object/);
});

test("validator: formats", () => {
  const out = msgs({
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: "Cake",
    image: "cake.jpg",
    prepTime: "30 minutes",
    datePublished: "03/12/2026",
    aggregateRating: { ratingValue: "4", },
    offers: { price: "$5", priceCurrency: "US" },
  });
  assert.match(out, /prepTime" must be an ISO 8601 duration/);
  assert.match(out, /datePublished" must be an ISO 8601 date/);
  assert.match(out, /"image" should be an absolute URL/);
  assert.match(out, /needs reviewCount or ratingCount/);
  assert.match(out, /priceCurrency must be an ISO 4217/);
  assert.match(out, /price must be a plain number/);
});

test("validator: FAQ questions, @graph, breadcrumb", () => {
  const faq = msgs({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Q" }] });
  assert.match(faq, /no acceptedAnswer text/);
  const g = msgs({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": "https://a.com/#o", name: "A", url: "https://a.com", logo: "https://a.com/l.png", sameAs: [] },
      { "@type": "Organization", "@id": "https://a.com/#o", name: "B" },
    ],
  });
  assert.match(g, /Duplicate @id/);
  const bc = msgs({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", name: "Home" }, { name: "x", position: 2 }] });
  assert.match(bc, /has no position/);
  assert.match(bc, /should have an item URL/);
});

test("validator accepts a complete article", () => {
  const o = buildSchema("article", {
    headline: "H",
    image: "https://a.com/i.jpg",
    datePublished: "2026-12-03T09:00:00+05:00",
    dateModified: "2026-12-04",
    authorName: "Sam",
    authorUrl: "https://a.com/sam",
  });
  assert.deepEqual(validateSchema(o), []);
});

test("isIsoDuration / isIsoDate / currency", () => {
  for (const ok of ["PT30M", "P1DT2H", "PT1H30M", "P2W", "PT0.5S"]) assert.ok(isIsoDuration(ok), ok);
  for (const bad of ["P", "PT", "30M", "1h", "P1H", ""]) assert.ok(!isIsoDuration(bad), bad);
  for (const ok of ["2026-12-03", "2026-12-03T09:00", "2026-12-03T09:00:00Z", "2026-02-28T10:00:00.5+05:30", "2026"]) assert.ok(isIsoDate(ok), ok);
  for (const bad of ["2026-02-30", "2026-13-01", "12/03/2026", "2026-12-03T25:00", "yesterday"]) assert.ok(!isIsoDate(bad), bad);
  assert.ok(isCurrencyCode("PKR"));
  assert.ok(!isCurrencyCode("pkr"));
  assert.ok(!isCurrencyCode("XYZ"));
});

test("escapeForScript neutralises script terminators", () => {
  const json = JSON.stringify({ a: "</script><script>alert(1)</script><!-- x" });
  const out = escapeForScript(json);
  assert.ok(!/<\/script/i.test(out));
  assert.ok(!out.includes("<!--"));
  assert.deepEqual(JSON.parse(out), { a: "</script><script>alert(1)</script><!-- x" });
  const tag = toScriptTag({ a: "</SCRIPT>" });
  assert.equal((tag.match(/<\/script>/gi) ?? []).length, 1);
});

test("extractJsonLd from HTML, bare JSON and broken JSON with location", () => {
  const html = `<head><script type="application/ld+json">{"@type":"A"}</script>
  <script type='application/ld+json' id="x">
  {
    "@type": "B",
    "name": "x",,
  }</script><script>var a=1</script></head>`;
  const blocks = extractJsonLd(html);
  assert.equal(blocks.length, 2);
  assert.deepEqual(blocks[0].value, { "@type": "A" });
  assert.ok(blocks[1].error);
  assert.ok((blocks[1].error?.line ?? 0) >= 1);
  assert.equal(extractJsonLd('[{"a":1}]').length, 1);
  assert.equal(extractJsonLd("<p>no data</p>").length, 0);
  const bad = extractJsonLd('{\n  "a": 1,\n  "b": }');
  assert.equal(bad[0].error?.line, 3);
});

test("composeGraph strips inner @context and preserves nested arrays", () => {
  const g = composeGraph([
    { "@context": "https://schema.org", "@type": "Organization", "@id": "#o", sameAs: ["a", "b"] },
    { "@context": "https://schema.org", "@type": "WebSite", publisher: { "@id": "#o" } },
  ]);
  const graph = g["@graph"] as Obj[];
  assert.equal(graph.length, 2);
  assert.equal(graph[0]["@context"], undefined);
  assert.deepEqual(graph[0].sameAs, ["a", "b"]);
});

test("parseQaText", () => {
  assert.deepEqual(parseQaText("Q: What?\nA: This.\n\nQ: Why?\nA: Because\nit is."), [
    { name: "What?", text: "This." },
    { name: "Why?", text: "Because it is." },
  ]);
  assert.deepEqual(parseQaText("How are you?\nFine.\n\nWhere?\nHere"), [
    { name: "How are you?", text: "Fine." },
    { name: "Where?", text: "Here" },
  ]);
  assert.deepEqual(parseQaText("  "), []);
});
