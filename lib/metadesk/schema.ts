import { isAbsoluteUrl, splitList, type Issue } from "./util.ts";

export type Item = Record<string, string>;
export type SchemaData = Record<string, string | Item[]>;
export type Obj = Record<string, unknown>;

export type FieldKind = "text" | "textarea" | "url" | "date" | "number" | "select" | "items";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  options?: { value: string; label: string }[];
  hint?: string;
  placeholder?: string;
  /** Required by Google for rich results. */
  req?: boolean;
  /** Sub-fields of a repeatable group. */
  items?: FieldDef[];
  itemLabel?: string;
}

export interface SchemaDef {
  id: string;
  label: string;
  fields: FieldDef[];
  build: (d: SchemaData) => Obj;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DAY_OPTIONS = DAYS.map((d) => ({ value: d, label: d }));

const str = (d: SchemaData, k: string): string => {
  const v = d[k];
  return typeof v === "string" ? v.trim() : "";
};
const list = (d: SchemaData, k: string): Item[] => {
  const v = d[k];
  return Array.isArray(v) ? v : [];
};
const num = (s: string): number | string => {
  const t = s.trim();
  return t !== "" && Number.isFinite(Number(t)) ? Number(t) : t;
};

function isEmpty(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.keys(v as Obj).length === 0;
  return false;
}

/** Removes empty strings, arrays and objects recursively so the output has no blank properties. */
export function clean<T>(value: T): T {
  if (Array.isArray(value)) return value.map(clean).filter((v) => !isEmpty(v)) as T;
  if (value && typeof value === "object") {
    const out: Obj = {};
    for (const [k, v] of Object.entries(value as Obj)) {
      const c = clean(v);
      if (!isEmpty(c)) out[k] = c;
    }
    return out as T;
  }
  return typeof value === "string" ? (value.trim() as T) : value;
}

/** Only the @type/name/url form of a nested entity, or an {"@id"} reference. */
function entity(type: string, name: string, url = "", ref = ""): Obj | undefined {
  if (ref) return { "@id": ref };
  if (!name && !url) return undefined;
  return { "@type": type, name, url };
}

const images = (s: string): string | string[] | undefined => {
  const l = splitList(s);
  return l.length > 1 ? l : l[0];
};

const money = (d: SchemaData, priceKey: string, curKey: string, extra: Obj = {}): Obj | undefined => {
  const price = str(d, priceKey);
  if (!price) return undefined;
  return { "@type": "Offer", price: price, priceCurrency: str(d, curKey).toUpperCase(), ...extra };
};

const rating = (d: SchemaData): Obj | undefined => {
  if (!str(d, "ratingValue")) return undefined;
  return {
    "@type": "AggregateRating",
    ratingValue: num(str(d, "ratingValue")),
    reviewCount: str(d, "reviewCount") ? num(str(d, "reviewCount")) : undefined,
    bestRating: str(d, "bestRating") ? num(str(d, "bestRating")) : undefined,
  };
};

const text = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: "text", ...extra });
const area = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: "textarea", ...extra });
const url = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: "url", placeholder: "https://", ...extra });
const date = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: "date", placeholder: "2026-12-03", hint: "ISO 8601, e.g. 2026-12-03 or 2026-12-03T09:00:00+05:00", ...extra });
const dur = (key: string, label: string): FieldDef => ({ key, label, kind: "text", placeholder: "PT30M", hint: "ISO 8601 duration, e.g. PT1H30M" });
const select = (key: string, label: string, options: string[], extra: Partial<FieldDef> = {}): FieldDef => ({
  key,
  label,
  kind: "select",
  options: options.map((o) => ({ value: o, label: o })),
  ...extra,
});

const RATING_FIELDS: FieldDef[] = [
  text("ratingValue", "Average rating", { placeholder: "4.6" }),
  text("reviewCount", "Number of ratings/reviews", { placeholder: "128" }),
  text("bestRating", "Best possible rating", { placeholder: "5" }),
];

const CURRENCY: FieldDef = text("currency", "Currency (ISO 4217)", { placeholder: "USD" });

const AVAILABILITY = ["InStock", "OutOfStock", "PreOrder", "BackOrder", "SoldOut", "LimitedAvailability", "OnlineOnly"];

export const LOCAL_TYPES = [
  "LocalBusiness",
  "Restaurant",
  "Store",
  "Dentist",
  "Physician",
  "HealthClub",
  "AutoRepair",
  "HairSalon",
  "RealEstateAgent",
  "LegalService",
  "FinancialService",
  "Hotel",
  "CafeOrCoffeeShop",
  "Bakery",
];

export function expandDays(from: string, to: string): string[] {
  const a = DAYS.indexOf(from);
  const b = DAYS.indexOf(to || from);
  if (a < 0) return [];
  if (b < 0) return [DAYS[a]];
  const out: string[] = [];
  for (let i = a; ; i = (i + 1) % 7) {
    out.push(DAYS[i]);
    if (i === b) break;
  }
  return out;
}

export const SCHEMA_TYPES: SchemaDef[] = [
  {
    id: "article",
    label: "Article / BlogPosting",
    fields: [
      select("articleType", "Type", ["Article", "BlogPosting", "NewsArticle"]),
      text("headline", "Headline", { req: true, hint: "Keep under 110 characters." }),
      area("description", "Description"),
      area("image", "Image URLs (one per line)", { hint: "Google prefers 16:9, 4:3 and 1:1 versions." }),
      date("datePublished", "Date published"),
      date("dateModified", "Date modified"),
      url("url", "Article URL"),
      select("authorType", "Author type", ["Person", "Organization"]),
      text("authorName", "Author name"),
      url("authorUrl", "Author page URL"),
      text("authorRef", "Author @id reference", { placeholder: "https://example.com/#author", hint: "Links to another entity in an @graph instead of repeating it." }),
      text("publisherName", "Publisher name"),
      url("publisherLogo", "Publisher logo URL"),
      text("publisherRef", "Publisher @id reference", { placeholder: "https://example.com/#organization" }),
    ],
    build: (d) => {
      const pub = str(d, "publisherRef")
        ? { "@id": str(d, "publisherRef") }
        : str(d, "publisherName")
          ? {
              "@type": "Organization",
              name: str(d, "publisherName"),
              logo: str(d, "publisherLogo") ? { "@type": "ImageObject", url: str(d, "publisherLogo") } : undefined,
            }
          : undefined;
      return {
        "@type": str(d, "articleType") || "Article",
        headline: str(d, "headline"),
        description: str(d, "description"),
        image: images(str(d, "image")),
        datePublished: str(d, "datePublished"),
        dateModified: str(d, "dateModified"),
        mainEntityOfPage: str(d, "url") ? { "@type": "WebPage", "@id": str(d, "url") } : undefined,
        author: entity(str(d, "authorType") || "Person", str(d, "authorName"), str(d, "authorUrl"), str(d, "authorRef")),
        publisher: pub,
      };
    },
  },
  {
    id: "product",
    label: "Product (Offer, rating)",
    fields: [
      text("name", "Product name", { req: true }),
      area("image", "Image URLs (one per line)"),
      area("description", "Description"),
      text("sku", "SKU"),
      text("mpn", "MPN"),
      text("brand", "Brand"),
      text("price", "Price", { placeholder: "29.99" }),
      CURRENCY,
      select("availability", "Availability", AVAILABILITY),
      url("offerUrl", "Offer URL"),
      date("priceValidUntil", "Price valid until"),
      ...RATING_FIELDS,
    ],
    build: (d) => ({
      "@type": "Product",
      name: str(d, "name"),
      image: images(str(d, "image")),
      description: str(d, "description"),
      sku: str(d, "sku"),
      mpn: str(d, "mpn"),
      brand: str(d, "brand") ? { "@type": "Brand", name: str(d, "brand") } : undefined,
      offers: money(d, "price", "currency", {
        availability: str(d, "availability") ? `https://schema.org/${str(d, "availability")}` : undefined,
        url: str(d, "offerUrl"),
        priceValidUntil: str(d, "priceValidUntil"),
      }),
      aggregateRating: rating(d),
    }),
  },
  {
    id: "faq",
    label: "FAQPage",
    fields: [
      {
        key: "faqs",
        label: "Questions and answers",
        kind: "items",
        itemLabel: "Question",
        items: [text("name", "Question"), area("text", "Answer (plain text or simple HTML)")],
      },
    ],
    build: (d) => ({
      "@type": "FAQPage",
      mainEntity: list(d, "faqs").filter((q) => q.name?.trim() || q.text?.trim()).map((q) => ({
        "@type": "Question",
        name: q.name,
        acceptedAnswer: { "@type": "Answer", text: q.text },
      })),
    }),
  },
  {
    id: "howto",
    label: "HowTo",
    fields: [
      text("name", "Title", { req: true }),
      area("description", "Description"),
      area("image", "Image URL"),
      dur("totalTime", "Total time"),
      text("costValue", "Estimated cost"),
      text("costCurrency", "Cost currency (ISO 4217)", { placeholder: "USD" }),
      area("supplies", "Supplies (one per line)"),
      area("tools", "Tools (one per line)"),
      {
        key: "steps",
        label: "Steps",
        kind: "items",
        itemLabel: "Step",
        items: [text("name", "Step name"), area("text", "Instructions"), url("url", "Step URL"), url("image", "Step image URL")],
      },
    ],
    build: (d) => ({
      "@type": "HowTo",
      name: str(d, "name"),
      description: str(d, "description"),
      image: str(d, "image"),
      totalTime: str(d, "totalTime"),
      estimatedCost: str(d, "costValue")
        ? { "@type": "MonetaryAmount", currency: str(d, "costCurrency").toUpperCase(), value: str(d, "costValue") }
        : undefined,
      supply: splitList(str(d, "supplies"), false).map((n) => ({ "@type": "HowToSupply", name: n })),
      tool: splitList(str(d, "tools"), false).map((n) => ({ "@type": "HowToTool", name: n })),
      step: list(d, "steps").filter((s) => s.name?.trim() || s.text?.trim()).map((s) => ({ "@type": "HowToStep", name: s.name, text: s.text, url: s.url, image: s.image })),
    }),
  },
  {
    id: "localbusiness",
    label: "LocalBusiness (opening hours)",
    fields: [
      select("businessType", "Business type", LOCAL_TYPES),
      text("name", "Name", { req: true }),
      area("image", "Image URL"),
      url("url", "Website URL"),
      text("telephone", "Telephone", { placeholder: "+1-555-0100" }),
      text("priceRange", "Price range", { placeholder: "$$" }),
      text("street", "Street address"),
      text("city", "City"),
      text("region", "State / region"),
      text("postalCode", "Postal code"),
      text("country", "Country (ISO code)", { placeholder: "US" }),
      text("lat", "Latitude", { placeholder: "40.7128" }),
      text("lng", "Longitude", { placeholder: "-74.0060" }),
      area("sameAs", "Profile URLs (one per line)"),
      {
        key: "hours",
        label: "Opening hours",
        kind: "items",
        itemLabel: "Hours",
        items: [
          select("from", "From day", DAYS),
          select("to", "To day", DAYS),
          text("opens", "Opens", { placeholder: "09:00" }),
          text("closes", "Closes", { placeholder: "17:00" }),
        ],
      },
    ],
    build: (d) => ({
      "@type": str(d, "businessType") || "LocalBusiness",
      name: str(d, "name"),
      image: images(str(d, "image")),
      url: str(d, "url"),
      telephone: str(d, "telephone"),
      priceRange: str(d, "priceRange"),
      address:
        str(d, "street") || str(d, "city")
          ? {
              "@type": "PostalAddress",
              streetAddress: str(d, "street"),
              addressLocality: str(d, "city"),
              addressRegion: str(d, "region"),
              postalCode: str(d, "postalCode"),
              addressCountry: str(d, "country"),
            }
          : undefined,
      geo: str(d, "lat") && str(d, "lng") ? { "@type": "GeoCoordinates", latitude: num(str(d, "lat")), longitude: num(str(d, "lng")) } : undefined,
      openingHoursSpecification: list(d, "hours")
        .filter((h) => h.from && h.opens && h.closes)
        .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: expandDays(h.from, h.to), opens: h.opens, closes: h.closes })),
      sameAs: splitList(str(d, "sameAs")),
    }),
  },
  {
    id: "organization",
    label: "Organization",
    fields: [
      text("name", "Name", { req: true }),
      url("url", "Website URL"),
      url("logo", "Logo URL", { hint: "Square or wide image, at least 112x112 px." }),
      area("description", "Description"),
      text("foundingDate", "Founding date", { placeholder: "2015" }),
      text("email", "Email"),
      text("telephone", "Telephone"),
      text("contactType", "Contact type", { placeholder: "customer support" }),
      area("sameAs", "Profile URLs (one per line)"),
    ],
    build: (d) => ({
      "@type": "Organization",
      name: str(d, "name"),
      url: str(d, "url"),
      logo: str(d, "logo"),
      description: str(d, "description"),
      foundingDate: str(d, "foundingDate"),
      email: str(d, "email"),
      contactPoint: str(d, "telephone") || str(d, "email") ? { "@type": "ContactPoint", telephone: str(d, "telephone"), email: str(d, "email"), contactType: str(d, "contactType") } : undefined,
      sameAs: splitList(str(d, "sameAs")),
    }),
  },
  {
    id: "person",
    label: "Person",
    fields: [
      text("name", "Name", { req: true }),
      url("url", "Website URL"),
      url("image", "Photo URL"),
      text("jobTitle", "Job title"),
      text("worksFor", "Works for (organization)"),
      text("email", "Email"),
      area("sameAs", "Profile URLs (one per line)"),
    ],
    build: (d) => ({
      "@type": "Person",
      name: str(d, "name"),
      url: str(d, "url"),
      image: str(d, "image"),
      jobTitle: str(d, "jobTitle"),
      worksFor: str(d, "worksFor") ? { "@type": "Organization", name: str(d, "worksFor") } : undefined,
      email: str(d, "email"),
      sameAs: splitList(str(d, "sameAs")),
    }),
  },
  {
    id: "event",
    label: "Event",
    fields: [
      text("name", "Event name", { req: true }),
      area("description", "Description"),
      date("startDate", "Start date", { req: true }),
      date("endDate", "End date"),
      select("attendanceMode", "Attendance mode", ["OfflineEventAttendanceMode", "OnlineEventAttendanceMode", "MixedEventAttendanceMode"]),
      select("status", "Event status", ["EventScheduled", "EventCancelled", "EventPostponed", "EventRescheduled", "EventMovedOnline"]),
      text("venue", "Venue name"),
      text("address", "Venue address"),
      url("onlineUrl", "Online event URL"),
      area("image", "Image URLs (one per line)"),
      text("organizer", "Organizer"),
      text("price", "Ticket price"),
      CURRENCY,
      url("offerUrl", "Ticket URL"),
    ],
    build: (d) => ({
      "@type": "Event",
      name: str(d, "name"),
      description: str(d, "description"),
      startDate: str(d, "startDate"),
      endDate: str(d, "endDate"),
      eventAttendanceMode: str(d, "attendanceMode") ? `https://schema.org/${str(d, "attendanceMode")}` : undefined,
      eventStatus: str(d, "status") ? `https://schema.org/${str(d, "status")}` : undefined,
      location: [
        str(d, "venue") || str(d, "address") ? { "@type": "Place", name: str(d, "venue"), address: str(d, "address") } : undefined,
        str(d, "onlineUrl") ? { "@type": "VirtualLocation", url: str(d, "onlineUrl") } : undefined,
      ].filter(Boolean),
      image: images(str(d, "image")),
      organizer: str(d, "organizer") ? { "@type": "Organization", name: str(d, "organizer") } : undefined,
      offers: money(d, "price", "currency", { url: str(d, "offerUrl"), availability: "https://schema.org/InStock" }),
    }),
  },
  {
    id: "recipe",
    label: "Recipe",
    fields: [
      text("name", "Recipe name", { req: true }),
      area("image", "Image URLs (one per line)", { req: true }),
      area("description", "Description"),
      text("author", "Author"),
      date("datePublished", "Date published"),
      dur("prepTime", "Prep time"),
      dur("cookTime", "Cook time"),
      dur("totalTime", "Total time"),
      text("recipeYield", "Yield", { placeholder: "4 servings" }),
      text("category", "Category", { placeholder: "Dessert" }),
      text("cuisine", "Cuisine", { placeholder: "Italian" }),
      text("keywords", "Keywords (comma separated)"),
      text("calories", "Calories per serving", { placeholder: "270 calories" }),
      area("ingredients", "Ingredients (one per line)"),
      {
        key: "steps",
        label: "Instructions",
        kind: "items",
        itemLabel: "Step",
        items: [area("text", "Instruction")],
      },
      ...RATING_FIELDS,
    ],
    build: (d) => ({
      "@type": "Recipe",
      name: str(d, "name"),
      image: images(str(d, "image")),
      description: str(d, "description"),
      author: str(d, "author") ? { "@type": "Person", name: str(d, "author") } : undefined,
      datePublished: str(d, "datePublished"),
      prepTime: str(d, "prepTime"),
      cookTime: str(d, "cookTime"),
      totalTime: str(d, "totalTime"),
      recipeYield: str(d, "recipeYield"),
      recipeCategory: str(d, "category"),
      recipeCuisine: str(d, "cuisine"),
      keywords: str(d, "keywords"),
      nutrition: str(d, "calories") ? { "@type": "NutritionInformation", calories: str(d, "calories") } : undefined,
      recipeIngredient: splitList(str(d, "ingredients"), false),
      recipeInstructions: list(d, "steps").filter((s) => s.text?.trim()).map((s) => ({ "@type": "HowToStep", text: s.text })),
      aggregateRating: rating(d),
    }),
  },
  {
    id: "breadcrumb",
    label: "BreadcrumbList",
    fields: [
      {
        key: "crumbs",
        label: "Breadcrumb trail (first to last)",
        kind: "items",
        itemLabel: "Level",
        items: [text("name", "Name"), url("url", "URL")],
      },
    ],
    build: (d) => ({
      "@type": "BreadcrumbList",
      itemListElement: list(d, "crumbs").filter((c) => c.name?.trim() || c.url?.trim()).map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    }),
  },
  {
    id: "website",
    label: "WebSite (sitelinks search box)",
    fields: [
      text("name", "Site name", { req: true }),
      text("alternateName", "Alternate name"),
      url("url", "Site URL", { req: true }),
      url("searchUrl", "Search URL template", { placeholder: "https://example.com/search?q={search_term_string}", hint: "Must contain {search_term_string}." }),
      text("publisherRef", "Publisher @id reference", { placeholder: "https://example.com/#organization" }),
    ],
    build: (d) => ({
      "@type": "WebSite",
      name: str(d, "name"),
      alternateName: str(d, "alternateName"),
      url: str(d, "url"),
      publisher: str(d, "publisherRef") ? { "@id": str(d, "publisherRef") } : undefined,
      potentialAction: str(d, "searchUrl")
        ? { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: str(d, "searchUrl") }, "query-input": "required name=search_term_string" }
        : undefined,
    }),
  },
  {
    id: "video",
    label: "VideoObject",
    fields: [
      text("name", "Title", { req: true }),
      area("description", "Description"),
      area("thumbnail", "Thumbnail URLs (one per line)", { req: true }),
      date("uploadDate", "Upload date", { req: true }),
      dur("duration", "Duration"),
      url("contentUrl", "Video file URL"),
      url("embedUrl", "Embed URL"),
    ],
    build: (d) => ({
      "@type": "VideoObject",
      name: str(d, "name"),
      description: str(d, "description"),
      thumbnailUrl: images(str(d, "thumbnail")),
      uploadDate: str(d, "uploadDate"),
      duration: str(d, "duration"),
      contentUrl: str(d, "contentUrl"),
      embedUrl: str(d, "embedUrl"),
    }),
  },
  {
    id: "software",
    label: "SoftwareApplication",
    fields: [
      text("name", "App name", { req: true }),
      select("appType", "Type", ["SoftwareApplication", "MobileApplication", "WebApplication"]),
      text("os", "Operating system", { placeholder: "Android 8+, Windows 11" }),
      text("category", "Category", { placeholder: "BusinessApplication" }),
      text("price", "Price (0 for free)"),
      CURRENCY,
      ...RATING_FIELDS,
    ],
    build: (d) => ({
      "@type": str(d, "appType") || "SoftwareApplication",
      name: str(d, "name"),
      operatingSystem: str(d, "os"),
      applicationCategory: str(d, "category"),
      offers: money(d, "price", "currency"),
      aggregateRating: rating(d),
    }),
  },
  {
    id: "job",
    label: "JobPosting",
    fields: [
      text("title", "Job title", { req: true }),
      area("description", "Description (HTML allowed)", { req: true }),
      date("datePosted", "Date posted", { req: true }),
      date("validThrough", "Apply by"),
      select("employmentType", "Employment type", ["FULL_TIME", "PART_TIME", "CONTRACTOR", "TEMPORARY", "INTERN", "VOLUNTEER", "PER_DIEM", "OTHER"]),
      text("company", "Hiring organization", { req: true }),
      url("companyUrl", "Organization website"),
      url("companyLogo", "Organization logo"),
      text("city", "City"),
      text("region", "State / region"),
      text("country", "Country (ISO code)"),
      select("remote", "Remote", ["", "TELECOMMUTE"]),
      text("salaryMin", "Salary minimum"),
      text("salaryMax", "Salary maximum"),
      text("salaryCurrency", "Salary currency (ISO 4217)"),
      select("salaryUnit", "Salary period", ["YEAR", "MONTH", "WEEK", "DAY", "HOUR"]),
    ],
    build: (d) => ({
      "@type": "JobPosting",
      title: str(d, "title"),
      description: str(d, "description"),
      datePosted: str(d, "datePosted"),
      validThrough: str(d, "validThrough"),
      employmentType: str(d, "employmentType"),
      hiringOrganization: str(d, "company") ? { "@type": "Organization", name: str(d, "company"), sameAs: str(d, "companyUrl"), logo: str(d, "companyLogo") } : undefined,
      jobLocationType: str(d, "remote"),
      jobLocation:
        str(d, "city") || str(d, "country")
          ? { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: str(d, "city"), addressRegion: str(d, "region"), addressCountry: str(d, "country") } }
          : undefined,
      baseSalary:
        str(d, "salaryMin") || str(d, "salaryMax")
          ? {
              "@type": "MonetaryAmount",
              currency: str(d, "salaryCurrency").toUpperCase(),
              value: {
                "@type": "QuantitativeValue",
                minValue: str(d, "salaryMin") ? num(str(d, "salaryMin")) : undefined,
                maxValue: str(d, "salaryMax") ? num(str(d, "salaryMax")) : undefined,
                unitText: str(d, "salaryUnit"),
              },
            }
          : undefined,
    }),
  },
];

export function schemaDef(id: string): SchemaDef | undefined {
  return SCHEMA_TYPES.find((t) => t.id === id);
}

/** Builds the JSON-LD object for one type from form data. Empty values are omitted. */
export function buildSchema(typeId: string, data: SchemaData): Obj {
  const def = schemaDef(typeId);
  if (!def) throw new Error(`Unknown schema type: ${typeId}`);
  const body = clean(def.build(data));
  const id = str(data, "id");
  return { "@context": "https://schema.org", ...(id ? { "@id": id } : {}), ...body } as Obj;
}

/** Combines several entities into one @graph (their own @context is dropped). */
export function composeGraph(entities: Obj[]): Obj {
  return {
    "@context": "https://schema.org",
    "@graph": entities.map((e) => {
      const { "@context": _ctx, ...rest } = e;
      void _ctx;
      return rest;
    }),
  };
}

/** Makes JSON safe inside a <script> element: no "</script" or "<!--" sequences. */
export function escapeForScript(json: string): string {
  return json
    .replace(/<\/(script)/gi, "<\\/$1")
    .replace(/<!--/g, "\\u003c!--")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function toScriptTag(value: unknown): string {
  return `<script type="application/ld+json">\n${escapeForScript(JSON.stringify(value, null, 2))}\n</script>`;
}

export function isIsoDuration(v: string): boolean {
  return /^P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$/.test(v);
}

export function isIsoDate(v: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec(v);
  if (!m) return /^\d{4}$/.test(v) || /^\d{4}-\d{2}$/.test(v);
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1) return false;
  if (d > new Date(Date.UTC(y, mo, 0)).getUTCDate()) return false;
  if (m[4] !== undefined && (Number(m[4]) > 23 || Number(m[5]) > 59)) return false;
  return true;
}

const CURRENCIES = new Set(
  "AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWL".split(" "),
);

export function isCurrencyCode(v: string): boolean {
  return CURRENCIES.has(v);
}

/** Hand-maintained from Google's structured data docs. "a|b" means any one of them. */
export const RULES: Record<string, { required: string[]; recommended: string[] }> = {
  Article: { required: [], recommended: ["headline", "image", "datePublished", "dateModified", "author.name", "author.url"] },
  Product: {
    required: ["name", "offers|review|aggregateRating"],
    recommended: ["image", "description", "sku", "brand", "offers.price", "offers.priceCurrency", "offers.availability"],
  },
  FAQPage: { required: ["mainEntity"], recommended: [] },
  HowTo: { required: ["name", "step"], recommended: ["image", "totalTime", "description"] },
  LocalBusiness: {
    required: ["name", "address"],
    recommended: ["telephone", "url", "image", "geo", "openingHoursSpecification", "priceRange"],
  },
  Organization: { required: [], recommended: ["name", "url", "logo", "sameAs"] },
  Person: { required: ["name"], recommended: ["url", "image", "sameAs"] },
  Event: {
    required: ["name", "startDate", "location"],
    recommended: ["endDate", "description", "image", "offers", "eventStatus", "eventAttendanceMode", "organizer"],
  },
  Recipe: {
    required: ["name", "image"],
    recommended: ["author", "datePublished", "description", "prepTime", "cookTime", "totalTime", "recipeYield", "recipeIngredient", "recipeInstructions", "aggregateRating", "nutrition.calories"],
  },
  BreadcrumbList: { required: ["itemListElement"], recommended: [] },
  WebSite: { required: [], recommended: ["name", "url", "potentialAction"] },
  VideoObject: { required: ["name", "thumbnailUrl", "uploadDate"], recommended: ["description", "duration", "contentUrl|embedUrl"] },
  SoftwareApplication: {
    required: ["name", "offers.price", "aggregateRating|review"],
    recommended: ["operatingSystem", "applicationCategory", "offers.priceCurrency"],
  },
  JobPosting: {
    required: ["title", "description", "datePosted", "hiringOrganization", "jobLocation|applicantLocationRequirements"],
    recommended: ["validThrough", "employmentType", "baseSalary", "hiringOrganization.name"],
  },
};

const ALIASES: Record<string, string> = {
  BlogPosting: "Article",
  NewsArticle: "Article",
  MobileApplication: "SoftwareApplication",
  WebApplication: "SoftwareApplication",
};

export function ruleKey(type: string): string | undefined {
  if (RULES[type]) return type;
  if (ALIASES[type]) return ALIASES[type];
  if (LOCAL_TYPES.includes(type)) return "LocalBusiness";
  return undefined;
}

function hasPath(node: unknown, path: string): boolean {
  if (Array.isArray(node)) return node.some((n) => hasPath(n, path));
  if (!node || typeof node !== "object") return false;
  const [head, ...rest] = path.split(".");
  const v = (node as Obj)[head];
  if (isEmpty(v)) return false;
  return rest.length ? hasPath(v, rest.join(".")) : true;
}

const DATE_KEYS = new Set(["datePublished", "dateModified", "startDate", "endDate", "validThrough", "datePosted", "uploadDate", "priceValidUntil"]);
const DURATION_KEYS = new Set(["duration", "totalTime", "prepTime", "cookTime"]);
const URL_KEYS = new Set(["url", "logo", "image", "contentUrl", "embedUrl", "thumbnailUrl", "sameAs", "item"]);

function walk(node: unknown, path: string, out: Issue[]): void {
  if (Array.isArray(node)) {
    node.forEach((n, i) => walk(n, `${path}[${i}]`, out));
    return;
  }
  if (!node || typeof node !== "object") return;
  const o = node as Obj;
  const add = (level: Issue["level"], p: string, message: string) => out.push({ level, path: p, message });
  for (const [k, v] of Object.entries(o)) {
    const p = path ? `${path}.${k}` : k;
    if (k.startsWith("@")) {
      if (typeof v === "object") walk(v, p, out);
      continue;
    }
    const strings = typeof v === "string" ? [v] : Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    if (typeof v === "string" && v.trim() === "") add("warn", p, `"${k}" is empty; remove it or fill it in.`);
    if (DATE_KEYS.has(k)) for (const s of strings) if (!isIsoDate(s)) add("error", p, `"${k}" must be an ISO 8601 date such as 2026-12-03 or 2026-12-03T09:00:00+05:00 (got "${s}").`);
    if (DURATION_KEYS.has(k)) for (const s of strings) if (!isIsoDuration(s)) add("error", p, `"${k}" must be an ISO 8601 duration such as PT1H30M (got "${s}").`);
    if (URL_KEYS.has(k)) for (const s of strings) if (s && !isAbsoluteUrl(s)) add("warn", p, `"${k}" should be an absolute URL (got "${s}").`);
    if (k === "priceCurrency" && typeof v === "string" && !isCurrencyCode(v)) add("error", p, `priceCurrency must be an ISO 4217 code such as USD or PKR (got "${v}").`);
    if (k === "price" && typeof v === "string" && v.trim() !== "" && !/^\d+(\.\d+)?$/.test(v.trim())) add("error", p, `price must be a plain number without symbols or commas (got "${v}").`);
    if (k === "price" && typeof v === "number" && v < 0) add("error", p, "price cannot be negative.");
    if (k === "aggregateRating" && v && typeof v === "object") {
      const r = v as Obj;
      if (isEmpty(r.reviewCount) && isEmpty(r.ratingCount)) add("warn", p, "aggregateRating needs reviewCount or ratingCount.");
      const rv = Number(r.ratingValue);
      const best = r.bestRating !== undefined ? Number(r.bestRating) : 5;
      if (Number.isFinite(rv) && (rv > best || rv < (r.worstRating !== undefined ? Number(r.worstRating) : 1))) add("warn", p, `ratingValue ${rv} is outside the rating scale.`);
      if (!Number.isFinite(rv)) add("error", p, "aggregateRating.ratingValue must be a number.");
    }
    if (typeof v === "object" && v) walk(v, p, out);
  }
}

/** Validates one JSON-LD object, array or @graph. */
export function validateSchema(input: unknown, path = ""): Issue[] {
  const out: Issue[] = [];
  if (Array.isArray(input)) {
    input.forEach((n, i) => out.push(...validateSchema(n, `${path}[${i}]`)));
    return out;
  }
  if (!input || typeof input !== "object") {
    return [{ level: "error", path, message: "JSON-LD must be an object or an array of objects." }];
  }
  const o = input as Obj;
  if (Array.isArray(o["@graph"])) {
    if (isEmpty(o["@context"])) out.push({ level: "error", path: "@context", message: 'Missing "@context": "https://schema.org".' });
    (o["@graph"] as unknown[]).forEach((n, i) => out.push(...validateSchema(n, `@graph[${i}]`)));
    const ids = (o["@graph"] as Obj[]).map((n) => (n && typeof n === "object" ? n["@id"] : undefined)).filter((x): x is string => typeof x === "string");
    const dup = ids.find((x, i) => ids.indexOf(x) !== i);
    if (dup) out.push({ level: "warn", path: "@graph", message: `Duplicate @id "${dup}".` });
    return out;
  }
  const p = (s: string) => (path ? `${path}.${s}` : s);
  if (!path.includes("@graph") && isEmpty(o["@context"])) out.push({ level: "error", path: p("@context"), message: 'Missing "@context": "https://schema.org".' });
  else if (typeof o["@context"] === "string" && !/^https?:\/\/schema\.org\/?$/.test(o["@context"])) out.push({ level: "warn", path: p("@context"), message: `Unusual @context "${o["@context"]}"; expected https://schema.org.` });
  const types = Array.isArray(o["@type"]) ? (o["@type"] as unknown[]).filter((t): t is string => typeof t === "string") : typeof o["@type"] === "string" ? [o["@type"]] : [];
  if (!types.length) {
    out.push({ level: "error", path: p("@type"), message: 'Missing "@type".' });
    return out;
  }
  const known = types.map(ruleKey).find(Boolean);
  if (!known) {
    out.push({ level: "warn", path: p("@type"), message: `"${types[0]}" has no rules in this checker. It may still be valid schema.org markup.` });
  } else {
    const rule = RULES[known];
    for (const req of rule.required) {
      if (!req.split("|").some((alt) => hasPath(o, alt))) out.push({ level: "error", path: p(req), message: `Missing required property "${req.replace(/\|/g, '" or "')}" for ${known}.` });
    }
    for (const rec of rule.recommended) {
      if (!rec.split("|").some((alt) => hasPath(o, alt))) out.push({ level: "warn", path: p(rec), message: `Recommended property "${rec.replace(/\|/g, '" or "')}" is missing.` });
    }
    if (known === "FAQPage" && Array.isArray(o.mainEntity)) {
      (o.mainEntity as Obj[]).forEach((q, i) => {
        if (isEmpty(q?.name)) out.push({ level: "error", path: p(`mainEntity[${i}].name`), message: `Question ${i + 1} has no name.` });
        if (!hasPath(q, "acceptedAnswer.text")) out.push({ level: "error", path: p(`mainEntity[${i}].acceptedAnswer.text`), message: `Question ${i + 1} has no acceptedAnswer text.` });
      });
    }
    if (known === "HowTo" && Array.isArray(o.step)) {
      (o.step as Obj[]).forEach((s, i) => {
        if (isEmpty(s?.text) && isEmpty(s?.name)) out.push({ level: "error", path: p(`step[${i}]`), message: `Step ${i + 1} needs text or name.` });
      });
    }
    if (known === "BreadcrumbList" && Array.isArray(o.itemListElement)) {
      (o.itemListElement as Obj[]).forEach((s, i, all) => {
        if (isEmpty(s?.name)) out.push({ level: "error", path: p(`itemListElement[${i}].name`), message: `Breadcrumb ${i + 1} has no name.` });
        if (isEmpty(s?.position)) out.push({ level: "error", path: p(`itemListElement[${i}].position`), message: `Breadcrumb ${i + 1} has no position.` });
        if (isEmpty(s?.item) && i < all.length - 1) out.push({ level: "warn", path: p(`itemListElement[${i}].item`), message: `Breadcrumb ${i + 1} should have an item URL (only the last may omit it).` });
      });
    }
  }
  walk(o, path, out);
  return out;
}

export interface JsonLdBlock {
  raw: string;
  value?: unknown;
  error?: { message: string; line: number; column: number };
}

/** Finds the line and column of a JSON.parse failure. */
export function jsonErrorLocation(text: string, message: string): { line: number; column: number } {
  const lc = /line (\d+) column (\d+)/i.exec(message);
  if (lc) return { line: Number(lc[1]), column: Number(lc[2]) };
  const pos = /position (\d+)/i.exec(message);
  const at = pos ? Math.min(Number(pos[1]), text.length) : text.length;
  const before = text.slice(0, at);
  const lines = before.split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

export function parseJsonBlock(raw: string): JsonLdBlock {
  try {
    return { raw, value: JSON.parse(raw) };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid JSON";
    return { raw, error: { message, ...jsonErrorLocation(raw, message) } };
  }
}

/** Reads every JSON-LD block from pasted HTML, or treats bare JSON as one block. */
export function extractJsonLd(input: string): JsonLdBlock[] {
  const re = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script\s*>/gi;
  const blocks = [...input.matchAll(re)].map((m) => parseJsonBlock(m[1].trim()));
  if (blocks.length) return blocks;
  const t = input.trim();
  if (/^[[{]/.test(t)) return [parseJsonBlock(t)];
  return [];
}

/** Turns pasted Q/A text into FAQ items. Accepts "Q:/A:" lines or blank-line separated pairs. */
export function parseQaText(input: string): Item[] {
  const text = input.replace(/\r/g, "").trim();
  if (!text) return [];
  if (/^\s*Q\s*[:.)]/im.test(text)) {
    const out: Item[] = [];
    for (const chunk of text.split(/^\s*Q\s*[:.)]\s*/im).slice(1)) {
      const [q, ...rest] = chunk.split(/^\s*A\s*[:.)]\s*/im);
      const name = q.trim().replace(/\s+/g, " ");
      const answer = rest.join(" ").trim().replace(/\s+/g, " ");
      if (name) out.push({ name, text: answer });
    }
    return out;
  }
  return text
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length)
    .map(([name, ...rest]) => ({ name, text: rest.join(" ") }));
}
