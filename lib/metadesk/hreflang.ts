import { csvToRecords, parseCsv } from "./csv.ts";
import { escapeAttr, escapeXml, isAbsoluteUrl, unescapeHtml, type Issue } from "./util.ts";

const pairs = (s: string): [string, string][] => s.split("|").map((p) => [p.slice(0, p.indexOf(":")), p.slice(p.indexOf(":") + 1)]);

/** ISO 639-1 language codes with English names. */
export const LANGUAGES: [string, string][] = pairs(
  "aa:Afar|ab:Abkhazian|ae:Avestan|af:Afrikaans|ak:Akan|am:Amharic|an:Aragonese|ar:Arabic|as:Assamese|av:Avaric|ay:Aymara|az:Azerbaijani|ba:Bashkir|be:Belarusian|bg:Bulgarian|bh:Bihari|bi:Bislama|bm:Bambara|bn:Bengali|bo:Tibetan|br:Breton|bs:Bosnian|ca:Catalan|ce:Chechen|ch:Chamorro|co:Corsican|cr:Cree|cs:Czech|cu:Church Slavic|cv:Chuvash|cy:Welsh|da:Danish|de:German|dv:Divehi|dz:Dzongkha|ee:Ewe|el:Greek|en:English|eo:Esperanto|es:Spanish|et:Estonian|eu:Basque|fa:Persian|ff:Fula|fi:Finnish|fj:Fijian|fo:Faroese|fr:French|fy:Western Frisian|ga:Irish|gd:Scottish Gaelic|gl:Galician|gn:Guarani|gu:Gujarati|gv:Manx|ha:Hausa|he:Hebrew|hi:Hindi|ho:Hiri Motu|hr:Croatian|ht:Haitian Creole|hu:Hungarian|hy:Armenian|hz:Herero|ia:Interlingua|id:Indonesian|ie:Interlingue|ig:Igbo|ii:Sichuan Yi|ik:Inupiaq|io:Ido|is:Icelandic|it:Italian|iu:Inuktitut|ja:Japanese|jv:Javanese|ka:Georgian|kg:Kongo|ki:Kikuyu|kj:Kuanyama|kk:Kazakh|kl:Kalaallisut|km:Khmer|kn:Kannada|ko:Korean|kr:Kanuri|ks:Kashmiri|ku:Kurdish|kv:Komi|kw:Cornish|ky:Kyrgyz|la:Latin|lb:Luxembourgish|lg:Ganda|li:Limburgish|ln:Lingala|lo:Lao|lt:Lithuanian|lu:Luba-Katanga|lv:Latvian|mg:Malagasy|mh:Marshallese|mi:Maori|mk:Macedonian|ml:Malayalam|mn:Mongolian|mr:Marathi|ms:Malay|mt:Maltese|my:Burmese|na:Nauru|nb:Norwegian Bokmal|nd:North Ndebele|ne:Nepali|ng:Ndonga|nl:Dutch|nn:Norwegian Nynorsk|no:Norwegian|nr:South Ndebele|nv:Navajo|ny:Chichewa|oc:Occitan|oj:Ojibwa|om:Oromo|or:Odia|os:Ossetian|pa:Punjabi|pi:Pali|pl:Polish|ps:Pashto|pt:Portuguese|qu:Quechua|rm:Romansh|rn:Rundi|ro:Romanian|ru:Russian|rw:Kinyarwanda|sa:Sanskrit|sc:Sardinian|sd:Sindhi|se:Northern Sami|sg:Sango|si:Sinhala|sk:Slovak|sl:Slovenian|sm:Samoan|sn:Shona|so:Somali|sq:Albanian|sr:Serbian|ss:Swati|st:Southern Sotho|su:Sundanese|sv:Swedish|sw:Swahili|ta:Tamil|te:Telugu|tg:Tajik|th:Thai|ti:Tigrinya|tk:Turkmen|tl:Tagalog|tn:Tswana|to:Tongan|tr:Turkish|ts:Tsonga|tt:Tatar|tw:Twi|ty:Tahitian|ug:Uyghur|uk:Ukrainian|ur:Urdu|uz:Uzbek|ve:Venda|vi:Vietnamese|vo:Volapuk|wa:Walloon|wo:Wolof|xh:Xhosa|yi:Yiddish|yo:Yoruba|za:Zhuang|zh:Chinese|zu:Zulu",
);

/** ISO 3166-1 alpha-2 region codes with English names. */
export const REGIONS: [string, string][] = pairs(
  "AD:Andorra|AE:United Arab Emirates|AF:Afghanistan|AG:Antigua and Barbuda|AI:Anguilla|AL:Albania|AM:Armenia|AO:Angola|AQ:Antarctica|AR:Argentina|AS:American Samoa|AT:Austria|AU:Australia|AW:Aruba|AX:Aland Islands|AZ:Azerbaijan|BA:Bosnia and Herzegovina|BB:Barbados|BD:Bangladesh|BE:Belgium|BF:Burkina Faso|BG:Bulgaria|BH:Bahrain|BI:Burundi|BJ:Benin|BL:Saint Barthelemy|BM:Bermuda|BN:Brunei|BO:Bolivia|BQ:Caribbean Netherlands|BR:Brazil|BS:Bahamas|BT:Bhutan|BV:Bouvet Island|BW:Botswana|BY:Belarus|BZ:Belize|CA:Canada|CC:Cocos Islands|CD:DR Congo|CF:Central African Republic|CG:Congo|CH:Switzerland|CI:Cote d'Ivoire|CK:Cook Islands|CL:Chile|CM:Cameroon|CN:China|CO:Colombia|CR:Costa Rica|CU:Cuba|CV:Cape Verde|CW:Curacao|CX:Christmas Island|CY:Cyprus|CZ:Czechia|DE:Germany|DJ:Djibouti|DK:Denmark|DM:Dominica|DO:Dominican Republic|DZ:Algeria|EC:Ecuador|EE:Estonia|EG:Egypt|EH:Western Sahara|ER:Eritrea|ES:Spain|ET:Ethiopia|FI:Finland|FJ:Fiji|FK:Falkland Islands|FM:Micronesia|FO:Faroe Islands|FR:France|GA:Gabon|GB:United Kingdom|GD:Grenada|GE:Georgia|GF:French Guiana|GG:Guernsey|GH:Ghana|GI:Gibraltar|GL:Greenland|GM:Gambia|GN:Guinea|GP:Guadeloupe|GQ:Equatorial Guinea|GR:Greece|GS:South Georgia|GT:Guatemala|GU:Guam|GW:Guinea-Bissau|GY:Guyana|HK:Hong Kong|HM:Heard Island|HN:Honduras|HR:Croatia|HT:Haiti|HU:Hungary|ID:Indonesia|IE:Ireland|IL:Israel|IM:Isle of Man|IN:India|IO:British Indian Ocean Territory|IQ:Iraq|IR:Iran|IS:Iceland|IT:Italy|JE:Jersey|JM:Jamaica|JO:Jordan|JP:Japan|KE:Kenya|KG:Kyrgyzstan|KH:Cambodia|KI:Kiribati|KM:Comoros|KN:Saint Kitts and Nevis|KP:North Korea|KR:South Korea|KW:Kuwait|KY:Cayman Islands|KZ:Kazakhstan|LA:Laos|LB:Lebanon|LC:Saint Lucia|LI:Liechtenstein|LK:Sri Lanka|LR:Liberia|LS:Lesotho|LT:Lithuania|LU:Luxembourg|LV:Latvia|LY:Libya|MA:Morocco|MC:Monaco|MD:Moldova|ME:Montenegro|MF:Saint Martin|MG:Madagascar|MH:Marshall Islands|MK:North Macedonia|ML:Mali|MM:Myanmar|MN:Mongolia|MO:Macao|MP:Northern Mariana Islands|MQ:Martinique|MR:Mauritania|MS:Montserrat|MT:Malta|MU:Mauritius|MV:Maldives|MW:Malawi|MX:Mexico|MY:Malaysia|MZ:Mozambique|NA:Namibia|NC:New Caledonia|NE:Niger|NF:Norfolk Island|NG:Nigeria|NI:Nicaragua|NL:Netherlands|NO:Norway|NP:Nepal|NR:Nauru|NU:Niue|NZ:New Zealand|OM:Oman|PA:Panama|PE:Peru|PF:French Polynesia|PG:Papua New Guinea|PH:Philippines|PK:Pakistan|PL:Poland|PM:Saint Pierre and Miquelon|PN:Pitcairn Islands|PR:Puerto Rico|PS:Palestine|PT:Portugal|PW:Palau|PY:Paraguay|QA:Qatar|RE:Reunion|RO:Romania|RS:Serbia|RU:Russia|RW:Rwanda|SA:Saudi Arabia|SB:Solomon Islands|SC:Seychelles|SD:Sudan|SE:Sweden|SG:Singapore|SH:Saint Helena|SI:Slovenia|SJ:Svalbard and Jan Mayen|SK:Slovakia|SL:Sierra Leone|SM:San Marino|SN:Senegal|SO:Somalia|SR:Suriname|SS:South Sudan|ST:Sao Tome and Principe|SV:El Salvador|SX:Sint Maarten|SY:Syria|SZ:Eswatini|TC:Turks and Caicos Islands|TD:Chad|TF:French Southern Territories|TG:Togo|TH:Thailand|TJ:Tajikistan|TK:Tokelau|TL:Timor-Leste|TM:Turkmenistan|TN:Tunisia|TO:Tonga|TR:Turkiye|TT:Trinidad and Tobago|TV:Tuvalu|TW:Taiwan|TZ:Tanzania|UA:Ukraine|UG:Uganda|UM:US Minor Outlying Islands|US:United States|UY:Uruguay|UZ:Uzbekistan|VA:Vatican City|VC:Saint Vincent and the Grenadines|VE:Venezuela|VG:British Virgin Islands|VI:US Virgin Islands|VN:Vietnam|VU:Vanuatu|WF:Wallis and Futuna|WS:Samoa|YE:Yemen|YT:Mayotte|ZA:South Africa|ZM:Zambia|ZW:Zimbabwe",
);

export const SCRIPTS: [string, string][] = [
  ["Latn", "Latin"],
  ["Cyrl", "Cyrillic"],
  ["Arab", "Arabic"],
  ["Hans", "Simplified Han"],
  ["Hant", "Traditional Han"],
  ["Deva", "Devanagari"],
  ["Grek", "Greek"],
  ["Hebr", "Hebrew"],
  ["Jpan", "Japanese"],
  ["Kore", "Korean"],
  ["Thai", "Thai"],
  ["Beng", "Bengali"],
];

const LANG_SET = new Set(LANGUAGES.map(([c]) => c));
const REGION_SET = new Set(REGIONS.map(([c]) => c));
const SCRIPT_SET = new Set(SCRIPTS.map(([c]) => c));
const LANG_FIX: Record<string, string> = { jp: "ja", kr: "ko", cn: "zh", ua: "uk", dk: "da", cz: "cs", gr: "el", se: "sv", iw: "he", ji: "yi" };
const REGION_FIX: Record<string, string> = { UK: "GB" };
const COUNTRY_TO_LANG: Record<string, string> = { us: "en", gb: "en", uk: "en", au: "en", ca: "en", in: "en", nz: "en", ie: "en", za: "en", pk: "ur", de: "de", fr: "fr", es: "es", it: "it", br: "pt", pt: "pt", jp: "ja", kr: "ko", cn: "zh", ru: "ru", nl: "nl", sa: "ar", ae: "ar", eg: "ar", tr: "tr", mx: "es", ar: "es" };

export interface CodeResult {
  ok: boolean;
  /** Normalised code (en-GB), or the trimmed input when it cannot be fixed. */
  code: string;
  errors: string[];
  warnings: string[];
  suggestion?: string;
}

/** Validates one hreflang value and normalises its case: language lower, Script Title, REGION upper. */
export function normalizeHreflang(input: string): CodeResult {
  const raw = input.trim();
  const res: CodeResult = { ok: false, code: raw, errors: [], warnings: [] };
  if (!raw) {
    res.errors.push("Language code is empty.");
    return res;
  }
  const lower = raw.toLowerCase().replace(/_/g, "-");
  if (lower === "x-default") {
    return { ok: true, code: "x-default", errors: [], warnings: raw === "x-default" ? [] : ["Case normalised to x-default."] };
  }
  const parts = lower.split("-");
  const [first, ...rest] = parts;
  let lang = first;
  if (!/^[a-z]{2,3}$/.test(first)) {
    res.errors.push(`"${parts[0]}" is not a language code. Use a 2-letter ISO 639-1 code such as en.`);
    return res;
  }
  if (first.length === 2 && !LANG_SET.has(first)) {
    if (LANG_FIX[first]) {
      res.errors.push(`"${first}" is not a valid language code. Did you mean "${LANG_FIX[first]}"?`);
      res.suggestion = [LANG_FIX[first], ...rest].join("-");
    } else if (REGION_SET.has(first.toUpperCase()) && rest.length === 0) {
      const guess = COUNTRY_TO_LANG[first];
      res.errors.push(`"${raw}" is a country code, not a language. A region needs a language first, for example ${guess ? `${guess}-${first.toUpperCase()}` : "en-US"}.`);
      if (guess) res.suggestion = `${guess}-${first === "uk" ? "GB" : first.toUpperCase()}`;
    } else res.errors.push(`"${first}" is not a valid ISO 639-1 language code.`);
    return res;
  }
  if (first.length === 3) res.warnings.push(`"${first}" is a 3-letter code. Google documents 2-letter ISO 639-1 codes; use one if a 2-letter equivalent exists.`);
  let script = "";
  let region = "";
  for (let i = 0; i < rest.length; i++) {
    const p = rest[i];
    if (/^[a-z]{4}$/.test(p) && !script && !region) {
      script = p[0].toUpperCase() + p.slice(1);
      if (!SCRIPT_SET.has(script)) res.warnings.push(`Script "${script}" is unusual; check it is a valid ISO 15924 code.`);
    } else if (/^[a-z]{2}$/.test(p) && !region) {
      const up = p.toUpperCase();
      if (REGION_FIX[up]) {
        res.errors.push(`"${up}" is not a valid region. Use "${REGION_FIX[up]}" for the United Kingdom.`);
        res.suggestion = [lang, script, REGION_FIX[up]].filter(Boolean).join("-");
      } else if (!REGION_SET.has(up)) res.errors.push(`"${up}" is not a valid ISO 3166-1 region code.`);
      region = up;
    } else if (/^\d{3}$/.test(p) && !region) {
      region = p;
      res.warnings.push(`"${p}" is a UN M49 region number; Google only documents ISO 3166-1 alpha-2 regions.`);
    } else if (/^[a-z]{4}$/.test(p) || /^[a-z]{2}$/.test(p)) {
      res.errors.push(`"${p}" is in the wrong position: use language-Script-REGION, for example zh-Hant-TW.`);
    } else res.errors.push(`"${p}" is not a valid subtag.`);
  }
  lang = lang.toLowerCase();
  const normalized = [lang, script, region].filter(Boolean).join("-");
  res.code = res.errors.length ? raw : normalized;
  res.ok = res.errors.length === 0;
  if (res.ok && normalized !== raw) res.warnings.push(`Case normalised to ${normalized}.`);
  return res;
}

export interface HreflangRow {
  code: string;
  url: string;
}

function normUrl(u: string): string {
  try {
    const p = new URL(u.trim());
    p.hash = "";
    return p.toString();
  } catch {
    return u.trim();
  }
}

function pathOf(u: string): string {
  try {
    return new URL(u).pathname;
  } catch {
    return "";
  }
}

/** Checks a set of alternates for one page. `selfUrl` is the page the tags will be placed on. */
export function validateSet(rows: HreflangRow[], opts: { selfUrl?: string } = {}): Issue[] {
  const out: Issue[] = [];
  const add = (level: Issue["level"], message: string, path?: string) => out.push({ level, message, path });
  const used = rows.map((r, i) => ({ ...r, i })).filter((r) => r.code.trim() || r.url.trim());
  if (!used.length) {
    add("info", "Add at least two language versions of the page.");
    return out;
  }
  const seen = new Map<string, number>();
  for (const r of used) {
    const n = normalizeHreflang(r.code);
    const where = `Row ${r.i + 1}`;
    for (const e of n.errors) add("error", `${where}: ${e}`, `row:${r.i}`);
    for (const w of n.warnings) add(w.startsWith("Case normalised") ? "info" : "warn", `${where}: ${w}`, `row:${r.i}`);
    if (n.ok) {
      const key = n.code.toLowerCase();
      if (seen.has(key)) add("error", `${where}: "${n.code}" is used twice (also in row ${(seen.get(key) ?? 0) + 1}). Each code may point to only one URL.`, `row:${r.i}`);
      else seen.set(key, r.i);
    }
    if (!r.url.trim()) add("error", `${where}: URL is empty.`, `row:${r.i}`);
    else if (!isAbsoluteUrl(r.url)) add("error", `${where}: URL must be absolute and start with https:// or http://.`, `row:${r.i}`);
  }
  const good = used.filter((r) => isAbsoluteUrl(r.url));
  if (!used.some((r) => normalizeHreflang(r.code).code === "x-default")) add("warn", "No x-default row. Add one for visitors whose language you do not target (often a language selector page).");
  if (used.length < 2) add("info", "A hreflang set needs at least two versions, including the page itself.");
  const self = opts.selfUrl?.trim();
  if (self) {
    if (!isAbsoluteUrl(self)) add("error", "The page URL for the self-reference check must be absolute.");
    else if (!good.some((r) => normUrl(r.url) === normUrl(self))) add("error", "Missing self-reference: the page's own URL is not in the set. Every version must list itself.");
  } else add("info", "Enter the URL of the page these tags go on to check that it references itself.");
  const protocols = new Set(good.map((r) => new URL(r.url).protocol));
  if (protocols.size > 1) add("warn", "Mixed http and https URLs. Use one protocol; alternates should be https and match the canonical URL.");
  const hosts = new Set(good.map((r) => new URL(r.url).host.toLowerCase()));
  if (hosts.size > 1) add("info", `${hosts.size} different hosts are used. That is fine for country domains, but mixing www and non-www by accident is a common mistake.`);
  const slashed = good.map((r) => pathOf(r.url)).filter((p) => p.length > 1);
  if (slashed.some((p) => p.endsWith("/")) && slashed.some((p) => !p.endsWith("/"))) add("warn", "Trailing slashes are inconsistent. Use exactly the URL form your canonical tags use.");
  const byUrl = new Map<string, string[]>();
  for (const r of good) {
    const k = normUrl(r.url);
    byUrl.set(k, [...(byUrl.get(k) ?? []), r.code.trim()]);
  }
  for (const [u, codes] of byUrl) if (codes.length > 1) add("info", `${u} is used for ${codes.join(", ")}. Make sure those really share one page.`);
  return out;
}

function validRows(rows: HreflangRow[]): { code: string; url: string }[] {
  const out: { code: string; url: string }[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const n = normalizeHreflang(r.code);
    if (!n.ok || !isAbsoluteUrl(r.url)) continue;
    const key = n.code.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ code: n.code, url: r.url.trim() });
  }
  return out;
}

export function toLinkTags(rows: HreflangRow[]): string {
  return validRows(rows)
    .map((r) => `<link rel="alternate" hreflang="${escapeAttr(r.code)}" href="${escapeAttr(r.url)}" />`)
    .join("\n");
}

function sitemapUrlBlock(loc: string, alternates: { code: string; url: string }[]): string {
  const links = alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(a.code)}" href="${escapeXml(a.url)}" />`).join("\n");
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${links}\n  </url>`;
}

const XML_HEAD = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`;

/** XML sitemap where every URL lists all alternates (including itself). */
export function toSitemapXml(rows: HreflangRow[]): string {
  const v = validRows(rows);
  if (!v.length) return "";
  const urls = [...new Set(v.filter((r) => r.code !== "x-default").map((r) => r.url))];
  const locs = urls.length ? urls : [...new Set(v.map((r) => r.url))];
  return `${XML_HEAD}\n${locs.map((u) => sitemapUrlBlock(u, v)).join("\n")}\n</urlset>\n`;
}

/** HTTP Link header value for non-HTML files such as PDFs. */
export function toHttpHeader(rows: HreflangRow[]): string {
  const v = validRows(rows);
  if (!v.length) return "";
  const enc = (u: string) => u.replace(/[<>"\s]/g, (c) => encodeURIComponent(c));
  return `Link: ${v.map((r) => `<${enc(r.url)}>; rel="alternate"; hreflang="${r.code}"`).join(", ")}`;
}

export interface GroupRow {
  group: string;
  code: string;
  url: string;
}

/** Reads CSV with columns group,lang,url (header optional). */
export function parseGroupCsv(text: string): GroupRow[] {
  return csvToRecords(parseCsv(text), ["group", "lang", "url"])
    .map((r) => ({ group: r.group, code: r.lang, url: r.url }))
    .filter((r) => r.group || r.code || r.url);
}

export function groupRows(rows: GroupRow[]): Map<string, HreflangRow[]> {
  const m = new Map<string, HreflangRow[]>();
  for (const r of rows) m.set(r.group || "(no group)", [...(m.get(r.group || "(no group)") ?? []), { code: r.code, url: r.url }]);
  return m;
}

/** One sitemap covering every page of every group. */
export function toMultiSitemap(rows: GroupRow[]): string {
  const blocks: string[] = [];
  for (const set of groupRows(rows).values()) {
    const v = validRows(set);
    const seen = new Set<string>();
    for (const r of v) {
      if (r.code === "x-default" || seen.has(r.url)) continue;
      seen.add(r.url);
      blocks.push(sitemapUrlBlock(r.url, v));
    }
  }
  return blocks.length ? `${XML_HEAD}\n${blocks.join("\n")}\n</urlset>\n` : "";
}

export function toMultiTags(rows: GroupRow[]): { group: string; tags: string }[] {
  return [...groupRows(rows)].map(([group, set]) => ({ group, tags: toLinkTags(set) }));
}

export interface Page {
  url: string;
  alternates: HreflangRow[];
}

function attrsOf(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) out[m[1].toLowerCase()] = unescapeHtml(m[2] ?? m[3] ?? m[4] ?? "");
  return out;
}

/** Collects hreflang alternates from HTML link tags and HTTP Link header text. */
export function extractAlternates(text: string): HreflangRow[] {
  const out: HreflangRow[] = [];
  for (const m of text.matchAll(/<link\b[^>]*>/gi)) {
    const a = attrsOf(m[0]);
    if ((a.rel ?? "").toLowerCase().split(/\s+/).includes("alternate") && a.hreflang && a.href) out.push({ code: a.hreflang, url: a.href });
  }
  for (const m of text.matchAll(/<([^>\s]+)>\s*;([^<,]*?hreflang\s*=\s*"?([A-Za-z0-9_-]+)"?[^<]*)/gi)) {
    if (/rel\s*=\s*"?alternate/i.test(m[2])) out.push({ code: m[3], url: m[1] });
  }
  return out;
}

/** Splits pasted text into pages. Each page starts with a line "# https://page-url". */
export function parsePages(text: string): Page[] {
  const sections = text.split(/^\s*#\s*(?=https?:\/\/)/m).map((s) => s.trim()).filter(Boolean);
  const pages: Page[] = [];
  for (const sec of sections) {
    const nl = sec.search(/\r?\n/);
    const head = (nl === -1 ? sec : sec.slice(0, nl)).trim();
    if (!/^https?:\/\//i.test(head)) continue;
    pages.push({ url: head, alternates: extractAlternates(nl === -1 ? "" : sec.slice(nl)) });
  }
  return pages;
}

export interface Reciprocity {
  urls: string[];
  /** matrix[i][j] is true when page i lists page j (the diagonal is the self-reference). */
  matrix: boolean[][];
  missing: { from: string; to: string }[];
  selfMissing: string[];
  notProvided: string[];
}

export function reciprocityMatrix(pages: Page[]): Reciprocity {
  const urls = pages.map((p) => p.url);
  const keys = urls.map(normUrl);
  const lists = pages.map((p) => new Set(p.alternates.map((a) => normUrl(a.url))));
  const matrix = keys.map((_, i) => keys.map((k) => lists[i].has(k)));
  const missing: Reciprocity["missing"] = [];
  const selfMissing: string[] = [];
  const notProvided = new Set<string>();
  pages.forEach((p, i) => {
    if (!lists[i].has(keys[i])) selfMissing.push(p.url);
    for (const a of p.alternates) {
      const k = normUrl(a.url);
      if (k === keys[i]) continue;
      const j = keys.indexOf(k);
      if (j < 0) notProvided.add(a.url);
      else if (!lists[j].has(keys[i])) missing.push({ from: p.url, to: urls[j] });
    }
  });
  return { urls, matrix, missing, selfMissing, notProvided: [...notProvided] };
}

export const PRESETS: { label: string; rows: HreflangRow[] }[] = [
  { label: "English + Urdu (Pakistan)", rows: [{ code: "en-PK", url: "https://example.com/en/" }, { code: "ur-PK", url: "https://example.com/ur/" }, { code: "x-default", url: "https://example.com/" }] },
  { label: "US / UK English", rows: [{ code: "en-US", url: "https://example.com/us/" }, { code: "en-GB", url: "https://example.com/uk/" }, { code: "x-default", url: "https://example.com/" }] },
  { label: "Chinese scripts", rows: [{ code: "zh-Hans", url: "https://example.com/zh-hans/" }, { code: "zh-Hant", url: "https://example.com/zh-hant/" }, { code: "x-default", url: "https://example.com/" }] },
];
