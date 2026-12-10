import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "title-description-pixel-length-checker";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Enter the URL, title and description",
    text: "Paste the page address, your title tag and your meta description. The preview updates as you type, and the meters show pixel width and character count.",
  },
  {
    title: "Pick desktop, mobile or both",
    text: "Google cuts text at different widths on each device. View both previews, switch to dark mode, or compare two title and description variants side by side.",
  },
  {
    title: "Test with a search query",
    text: "Type the query people use and matching words are bolded in the description, just like a real results page. Toggle rating, price, FAQ and sitelink add-ons to see what structured data could add.",
  },
  {
    title: "Check many pages at once",
    text: "Switch to Bulk CSV check, paste or load url,title,description rows, see pass or fix for every page, and export the issues as a CSV.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How long should a title tag be in pixels?",
    a: "Google displays roughly 580 to 600 pixels of a title on desktop, which is about 50 to 60 characters of average text. Because the limit is measured in pixels, a title full of wide letters such as W and M is cut sooner than one with narrow letters such as i and l. Aim to keep the key words in the first 500 pixels.",
  },
  {
    q: "Why does Google rewrite my title?",
    a: "Google rewrites titles when they are too long, stuffed with keywords, identical across many pages, or do not match what the page is about. It may use your H1, anchor text from other links or the site name instead. Writing a concise, accurate, unique title that matches the main heading reduces rewrites.",
  },
  {
    q: "How long can a meta description be?",
    a: "On desktop Google shows about 920 pixels, roughly 150 to 160 characters, and about 680 pixels on mobile. There is no official character limit, and Google sometimes shows longer snippets. Put the important message first so it survives truncation on every device.",
  },
  {
    q: "Does the meta description affect rankings?",
    a: "Not directly. Google has said meta descriptions are not a ranking factor. They still matter because a clear, relevant description can earn more clicks, and click-through is what you actually want from a results page. Google may also replace your description with text from the page that better matches the query.",
  },
  {
    q: "Why is my mobile snippet shorter?",
    a: "Mobile screens are narrower, so the same text wraps over more lines and Google shows less of it, about 680 pixels for descriptions in this model. Titles may wrap onto two lines instead of being cut. Check both previews so the beginning of your text works alone.",
  },
];

const ABOUT = (
  <>
    <h2>Pixels versus characters</h2>
    <p>
      Google does not count characters when it shortens a title or a snippet; it measures the width of the rendered text. A
      60-character title made of narrow letters can fit comfortably, while 50 characters of capitals may be cut with an ellipsis.
      That is why a character counter alone can mislead you. This tool measures your text in the browser using the same Arial-style
      font and sizes that Google results use (20 pixels for titles and 14 pixels for descriptions), so the truncation point you
      see is a close match to what searchers get. Wide scripts such as Chinese, Japanese and emoji are measured at their real
      width, and right-to-left text such as Urdu or Arabic is handled correctly.
    </p>
    <h3>How Google rewrites snippets</h3>
    <p>
      Treat every preview as a model, not a promise. Google generates the visible title and description for each query and may
      swap in text from the page, your headings or the site name. A good description that answers the query is used more often.
      If the description box is empty, Google builds a snippet from page content, which the preview shows as a reminder.
    </p>
    <h3>Writing for click-through rate</h3>
    <p>
      Lead with the benefit or the answer, include the main keyword naturally near the start, and add a reason to click such as a
      number, a year or a clear outcome. Avoid repeating the same title across pages and avoid stuffing keywords. Matching query
      words are shown in bold in the description, so use the query box to check that your wording lines up with what people search.
    </p>
    <h3>Rich results and bulk checks</h3>
    <p>
      Stars, prices, FAQ dropdowns and sitelinks make a result larger and more eye-catching, but they come from structured data
      and not from the description. Use the <a href="/schema-org-json-ld-generator/">schema markup generator</a> to create it. For a whole site,
      paste a CSV export of URLs, titles and descriptions into bulk mode to find missing, duplicate and over-long entries in
      seconds, then download the failing rows to hand to your team. Build the tags themselves with the{" "}
      <a href="/meta-tag-preview/">meta tag generator</a>.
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
