import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "meta-tag-preview";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Fill in the basics",
    text: "Type your page title, meta description and canonical URL. Length meters show the pixel width Google uses, so you can see when text will be cut off.",
  },
  {
    title: "Review the Open Graph and X fields",
    text: "Social tags are filled in from your basics automatically. Override any field, add an absolute og:image URL, and pick the card type.",
  },
  {
    title: "Check the live previews",
    text: "Switch between Google desktop and mobile, Facebook and LinkedIn, X, and a generic chat unfurl. Run the image checker to confirm size and aspect ratio.",
  },
  {
    title: "Copy the code",
    text: "Choose plain HTML, a Next.js metadata object, Nuxt useHead, React Helmet or Astro, then copy or download. Already have tags? Paste your head to import and audit them.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What meta tags does a page actually need in 2026?",
    a: "The essentials are a unique <title>, a meta description, a canonical link, a viewport tag and a charset. Add Open Graph (og:title, og:description, og:url, og:image) so links look good when shared, and a twitter:card tag for X. Robots tags are only needed when you want to restrict indexing or snippets. Everything else is optional.",
  },
  {
    q: "What size should an Open Graph image be?",
    a: "Use 1200 x 630 pixels (a 1.91:1 ratio) as a PNG or JPG under 5 MB, served from an absolute https URL. Keep important content in the centre, because some apps crop it to a square. Images narrower than 600 px may appear as small thumbnails instead of large cards.",
  },
  {
    q: "Why does Facebook show an old image after I change og:image?",
    a: "Facebook, LinkedIn and X cache the first scrape of each URL. After updating the tag, re-scrape the page with the Facebook Sharing Debugger or the LinkedIn Post Inspector. The most reliable trick is to give the new image a different file name, for example og-v2.png, so no old cache entry can match.",
  },
  {
    q: "Is the meta keywords tag still used by Google?",
    a: "No. Google has ignored the meta keywords tag for search ranking for many years, and Bing treats it as a spam signal at worst. You can safely leave it out and spend the time on the title and description instead.",
  },
  {
    q: "What is the difference between og:title and the title tag?",
    a: "The title tag is what browsers and search engines show for your page. og:title is read by social networks and chat apps when someone shares a link. They can be identical, but og:title is a good place for a shorter, punchier headline without the brand suffix. If og:title is missing, many apps fall back to the title tag.",
  },
];

const ABOUT = (
  <>
    <h2>Which tags search engines and social apps read</h2>
    <p>
      Search engines mainly read the <code>&lt;title&gt;</code>, the meta description, the canonical link and the robots
      directives. The title is a strong relevance signal and is usually the clickable headline in results. The description does
      not affect rankings directly, but a clear one earns more clicks, and Google may replace it with text from the page when it
      thinks that fits the query better. The canonical link tells crawlers which URL is the preferred version when the same
      content is reachable at several addresses.
    </p>
    <p>
      Social apps ignore most of that and read <strong>Open Graph</strong> tags instead. Facebook, LinkedIn, Slack, Discord,
      WhatsApp and many others look for <code>og:title</code>, <code>og:description</code>, <code>og:image</code> and{" "}
      <code>og:url</code>. X (Twitter) reads its own <code>twitter:*</code> tags first and falls back to Open Graph. This
      generator fills the social tags from your basic fields and lets you override each one, so you only write the text once.
    </p>
    <h3>Pixels, not characters</h3>
    <p>
      Google truncates titles and descriptions by width in pixels rather than by character count. Ten capital W letters take far
      more room than ten lowercase i letters. The meters here measure your text with real browser font metrics, using the
      Arial-style font Google results use, so the warning appears when your text would really be cut. As a guide, a desktop title
      has room for about 580 pixels and a description for about 920 pixels, with less on mobile.
    </p>
    <h3>Image specifications</h3>
    <p>
      The safest Open Graph image is 1200 x 630 pixels, in a 1.91:1 ratio, under 5 MB and hosted at an absolute https URL.
      Relative paths such as <code>/og.png</code> are ignored by most crawlers. Square images work for the smaller summary card
      but are cropped on large cards, so keep logos and text inside the central safe zone. The image checker above reads the
      dimensions of a local file or URL and warns about ratio, size and weight.
    </p>
    <h3>Cache busting with platform debuggers</h3>
    <p>
      Platforms remember what they scraped. After you change an image or title, use the Facebook Sharing Debugger, LinkedIn Post
      Inspector or the X card preview to force a fresh fetch, and consider versioning image file names. Slack and Discord refresh
      their own caches after a while, and adding a harmless query string to the shared link also triggers a new unfurl.
    </p>
    <h3>Private by design</h3>
    <p>
      Everything runs in your browser. The importer reads HTML you paste and never fetches another site, because browsers block
      that for good reasons. Once your tags are ready, add structured data with the{" "}
      <a href="/schema-org-json-ld-generator/">schema markup generator</a>, check how the result looks with the{" "}
      <a href="/title-description-pixel-length-checker/">Google snippet preview</a> or generate <a href="/hreflang-tag-generator/">hreflang tags</a> for
      multilingual pages.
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
