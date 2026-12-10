import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "schema-org-json-ld-generator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Choose a schema type",
    text: "Pick Article, Product, FAQPage, HowTo, LocalBusiness, Event, Recipe and more. The form shows only the fields that type needs.",
  },
  {
    title: "Fill in the details",
    text: "Enter your content, add FAQ pairs, steps, breadcrumb levels or opening hours with the repeatable lists, and reorder them with Up and Down.",
  },
  {
    title: "Fix what the validator flags",
    text: "The checker lists missing required and recommended properties, bad dates, durations, URLs and currency codes before you publish.",
  },
  {
    title: "Copy the script tag",
    text: "Copy or download the JSON-LD wrapped in a script tag, paste it into your page, then verify it with Google's Rich Results Test.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What is JSON-LD and where do I put it?",
    a: "JSON-LD is a block of JSON inside a <script type=\"application/ld+json\"> tag that describes the page for search engines using the schema.org vocabulary. Place it in the <head> or <body> of the page it describes. Google recommends JSON-LD over older formats such as Microdata.",
  },
  {
    q: "Which schema types still get rich results?",
    a: "Google supports rich results for products, recipes, events, job postings, articles, videos, breadcrumbs, local business, software apps, reviews and several others. FAQ and HowTo rich results are now shown only in limited cases, but the markup remains valid and can help other systems understand the page. Check Google's documentation for current eligibility.",
  },
  {
    q: "Does schema markup improve rankings?",
    a: "Structured data is not a direct ranking factor. It helps search engines understand the page and makes it eligible for rich results such as stars, prices and event details, which can raise click-through rate. The markup must match content that users can actually see on the page.",
  },
  {
    q: "Can I have multiple JSON-LD blocks on one page?",
    a: "Yes. You can use several script tags, or combine entities into one block with @graph. Using @graph with @id references lets you connect things, for example an Article whose publisher points to the Organization defined elsewhere in the same block.",
  },
  {
    q: "Why doesn't my FAQ rich result show?",
    a: "Google now shows FAQ rich results only for a small set of well-known authoritative government and health sites, so most pages no longer get them even with valid markup. Also check that the questions and answers are visible on the page, that the JSON is valid and that the page is indexed.",
  },
];

const ABOUT = (
  <>
    <h2>Rich result eligibility and what to mark up</h2>
    <p>
      Structured data gives search engines a precise description of what a page is about: a product with a price, an article with an
      author, an event with a date and a place. When Google understands the page and the markup meets its guidelines, the result can
      be shown with extra details such as ratings, prices, images, breadcrumbs or event times. Eligibility depends on the type, the
      quality of the page and Google&apos;s current policies, so valid markup is necessary but never a guarantee of a rich result.
    </p>
    <h3>Required versus recommended properties</h3>
    <p>
      Every type has properties that Google requires before it will consider the markup, and others that are recommended because they
      make the result richer. This generator keeps a hand-maintained rules table based on Google&apos;s documentation. Missing
      required properties are shown as errors, missing recommended ones as warnings. It also checks ISO 8601 dates and durations,
      absolute URLs, plain-number prices and ISO 4217 currency codes, which are the mistakes that most often block a result.
    </p>
    <h3>@graph and @id</h3>
    <p>
      Instead of repeating the same organization inside every article, define it once with an <code>@id</code> such as{" "}
      <code>https://example.com/#organization</code> and refer to it from other entities with <code>{`{ "@id": "..." }`}</code>. Add
      several entities in the generator and enable the combined @graph to produce a single connected block of Organization, WebSite
      and Article data.
    </p>
    <h3>Common validation errors</h3>
    <ul>
      <li>Dates written as 03/12/2026 instead of 2026-12-03.</li>
      <li>Durations such as &quot;30 minutes&quot; instead of PT30M.</li>
      <li>Prices with a currency symbol or thousands separator, and currency names instead of codes like USD or PKR.</li>
      <li>Ratings without a review count, or a rating value outside the scale.</li>
      <li>Relative image and page URLs instead of absolute ones.</li>
      <li>Invalid JSON, usually a trailing comma, which the paste tool reports with a line and column.</li>
    </ul>
    <p>
      Strings are escaped so that text such as &lt;/script&gt; cannot break out of the script tag. Use the paste and validate tab to
      audit markup that is already on your site, and combine this tool with the <a href="/meta-tag-preview/">meta tag generator</a> and the{" "}
      <a href="/title-description-pixel-length-checker/">snippet preview</a> to finish your page&apos;s search appearance.
    </p>
  </>
);

export default function Page() {
  return (
    <ToolPage site={site} slug={SLUG} steps={STEPS} faqs={FAQS} about={ABOUT}>
      <Tool />
    </ToolPage>
  );
}
