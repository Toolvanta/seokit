import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "hreflang-tag-generator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "List every language version",
    text: "Add a row for each language or region version of the page. Pick the language and country from the lists or type a code such as en-GB, ur-PK or zh-Hant.",
  },
  {
    title: "Add x-default and your own URL",
    text: "Add an x-default row for visitors you do not target, and enter the URL of the page itself so the tool can confirm it references itself.",
  },
  {
    title: "Fix the validation warnings",
    text: "Invalid codes such as en-UK come with a one-click fix. The checker also flags duplicate codes, relative URLs, mixed protocols and inconsistent trailing slashes.",
  },
  {
    title: "Copy the HTML, sitemap or header",
    text: "Switch between link tags for the head, an XML sitemap with xhtml:link entries, or an HTTP Link header for PDFs. Use the multi-page CSV mode for whole sites.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What is the correct hreflang code for UK English?",
    a: "Use en-GB. The region part must be an ISO 3166-1 alpha-2 country code, and the United Kingdom's code is GB, not UK. The generator flags en-UK as invalid and suggests en-GB. Codes are case-insensitive, but the usual form is lowercase language and uppercase region.",
  },
  {
    q: "Do I need x-default?",
    a: "It is optional but recommended. The x-default value tells search engines which page to show to users whose language or region does not match any of your versions, often a language selector or your main international page. Add it once per set of alternates.",
  },
  {
    q: "Should hreflang go in the sitemap or the head?",
    a: "Both work, and Google treats them equally. Choose one method per page set. HTML tags in the head are simple for small sites. An XML sitemap keeps the markup out of your pages and is easier to manage when you have many languages or thousands of URLs. HTTP headers are the option for non-HTML files such as PDFs.",
  },
  {
    q: "What are hreflang return links?",
    a: "Hreflang annotations must be reciprocal. If page A lists page B as an alternate, page B must also list page A. Without return links, search engines may ignore the annotations. Every version should also reference itself. The return-link checker in this tool shows a matrix of missing links.",
  },
  {
    q: "Does hreflang work for Bing?",
    a: "Bing does not rely on hreflang as Google does. It uses the content-language meta tag, the HTML lang attribute and signals such as the domain, server location and the language of the content. Keep hreflang for Google and Yandex and set a correct lang attribute for Bing.",
  },
];

const ABOUT = (
  <>
    <h2>Hreflang code formats</h2>
    <p>
      A hreflang value tells search engines which language, and optionally which region, a page is meant for. The format is a language
      code from ISO 639-1 such as <code>en</code>, <code>ur</code> or <code>fr</code>, optionally followed by a four-letter script
      such as <code>Hant</code> and a country code from ISO 3166-1 alpha-2 such as <code>GB</code> or <code>PK</code>. Examples are{" "}
      <code>en</code>, <code>en-GB</code>, <code>ur-PK</code>, <code>zh-Hant</code> and <code>sr-Latn-RS</code>. A region on its own,
      such as <code>US</code>, is not allowed, and the special value <code>x-default</code> marks the fallback page.
    </p>
    <h3>Three ways to implement hreflang</h3>
    <p>
      The first method is <code>&lt;link rel=&quot;alternate&quot; hreflang=&quot;...&quot;&gt;</code> tags in the head of every
      version. The second is an XML sitemap where each <code>&lt;url&gt;</code> lists all of its alternates with{" "}
      <code>xhtml:link</code> elements. The third is an HTTP <code>Link</code> header, which is the only option for files that have no
      HTML head. All three are equivalent for Google. Pick one per page set to avoid conflicts and make maintenance easier.
    </p>
    <h3>Common mistakes</h3>
    <ul>
      <li>Using <code>en-UK</code> instead of <code>en-GB</code>, or language codes such as <code>jp</code> instead of <code>ja</code>.</li>
      <li>Missing return links, so that one version points to another that does not point back.</li>
      <li>Forgetting the self-referencing entry for the page itself.</li>
      <li>Relative URLs, or alternates that differ from the canonical URL by protocol, host or trailing slash.</li>
      <li>Pointing hreflang at pages that redirect, return an error or are blocked by robots.txt.</li>
    </ul>
    <h3>Working at scale</h3>
    <p>
      For a whole site, paste a CSV with a page group, a language and a URL on each row. The tool builds one multilingual sitemap and a
      set of tags for every page, validating each group. Use the return-link checker to audit existing pages by pasting their tags.
      Everything runs in your browser; it never crawls your site. Combine it with the <a href="/meta-tag-preview/">meta tag generator</a> to finish the
      head of each page.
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
