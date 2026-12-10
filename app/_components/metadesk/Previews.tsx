"use client";

import { Fragment, useState } from "react";
import { boldQueryTerms, formatSerpUrl, snippetMetrics, type Device, type Measurer } from "../../../lib/metadesk/serp";
import { isAbsoluteUrl } from "../../../lib/metadesk/util";

export interface SerpExtras {
  rating: boolean;
  price: boolean;
  faq: boolean;
  sitelinks: boolean;
}

export const NO_EXTRAS: SerpExtras = { rating: false, price: false, faq: false, sitelinks: false };

export function SerpPreview({
  url,
  title,
  description,
  device,
  dark = false,
  query = "",
  datePrefix = "",
  extras = NO_EXTRAS,
  measurer,
  showTruncation = false,
  limits,
}: {
  url: string;
  title: string;
  description: string;
  device: Device;
  dark?: boolean;
  query?: string;
  datePrefix?: string;
  extras?: SerpExtras;
  measurer: Measurer;
  showTruncation?: boolean;
  limits?: { titlePx?: number; descPx?: number };
}) {
  const m = snippetMetrics(title.trim(), description.trim(), device, measurer, limits);
  const u = formatSerpUrl(url);
  const crumbs = u.valid ? [u.origin.replace(/^https?:\/\//, ""), ...u.segments] : [];
  const shownDesc = m.description.text;
  const parts = boldQueryTerms(shownDesc, query);
  return (
    <div className={`st-card st-serp is-${device} ${dark ? "is-dark" : "is-light"}`}>
      <div className="st-serp-site">
        <span className="st-serp-fav" aria-hidden="true">
          {(u.host[0] ?? "?").toUpperCase()}
        </span>
        <span className="st-serp-host">
          <strong>{u.host || "example.com"}</strong>
          <span>{u.valid ? (device === "mobile" ? crumbs.join(" › ") : [u.origin, ...u.segments].join(" › ")) : "https://example.com › page"}</span>
        </span>
      </div>
      <h3 className="st-serp-title">{m.title.text || <span className="st-serp-empty">Untitled page</span>}</h3>
      {extras.rating && (
        <p className="st-serp-extra">
          <span className="st-stars" aria-hidden="true">★★★★☆</span> Rating: 4.6 · 128 reviews
        </p>
      )}
      {extras.price && <p className="st-serp-extra">$24.00 · In stock</p>}
      <p className="st-serp-desc">
        {datePrefix && <span className="st-serp-date">{datePrefix} — </span>}
        {shownDesc ? (
          parts.map((p, i) => (p.bold ? <b key={i}>{p.text}</b> : <Fragment key={i}>{p.text}</Fragment>))
        ) : (
          <span className="st-serp-empty">Google will pick text from the page.</span>
        )}
      </p>
      {extras.faq && (
        <div className="st-serp-faq" aria-hidden="true">
          <div>
            <span>How does it work?</span>
            <span>⌄</span>
          </div>
          <div>
            <span>Is it free to use?</span>
            <span>⌄</span>
          </div>
        </div>
      )}
      {extras.sitelinks && (
        <div className="st-serp-sitelinks" aria-hidden="true">
          {["Pricing", "Features", "Blog", "Contact"].map((s) => (
            <div key={s}>
              {s}
              <small>Short sitelink description</small>
            </div>
          ))}
        </div>
      )}
      {showTruncation && (m.title.truncated || m.description.truncated) && (
        <p className="st-trunc">
          {m.title.truncated && (
            <>
              Title is cut after: “{m.title.visible}” <del>{m.title.hidden}</del>.{" "}
            </>
          )}
          {m.description.truncated && (
            <>
              Description is cut after: “{m.description.visible}” <del>{m.description.hidden}</del>.
            </>
          )}
        </p>
      )}
    </div>
  );
}

/** Image with a clear reason when it cannot be shown. Remount with a new `key` when `src` changes. */
export function PreviewImage({ src, ratio = 1200 / 630, className }: { src: string; ratio?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const loadable = /^blob:/i.test(src) || isAbsoluteUrl(src);
  let msg = "";
  if (!src) msg = "No image set";
  else if (!loadable) msg = "Relative image URL: social apps cannot resolve it. Use a full https:// URL.";
  else if (failed) msg = "Image failed to load: the URL may return 404, block hotlinking or not be an image.";
  return (
    <div className={`st-img ${className ?? ""}`} style={{ aspectRatio: String(ratio) }}>
      {msg ? (
        <span className="st-img-msg" role="img" aria-label={msg}>
          {msg}
        </span>
      ) : (
        <img src={src} alt="" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

export interface SocialData {
  title: string;
  description: string;
  url: string;
  image: string;
  siteName: string;
  card: "summary" | "summary_large_image";
}

function domainOf(url: string, fallback: string): string {
  const u = formatSerpUrl(url);
  return u.valid ? u.host : fallback;
}

export function FacebookCard({ d, variant = "facebook" }: { d: SocialData; variant?: "facebook" | "linkedin" }) {
  return (
    <div className={`st-card st-social is-light`}>
      <PreviewImage key={d.image} src={d.image} />
      <div className="st-social-body">
        {variant === "facebook" && <span className="st-social-domain">{domainOf(d.url, d.siteName || "example.com")}</span>}
        <span className="st-social-title">{d.title || "Your page title appears here"}</span>
        {variant === "facebook" && d.description && <span className="st-social-desc">{d.description}</span>}
        {variant === "linkedin" && <span className="st-social-domain">{domainOf(d.url, d.siteName || "example.com")}</span>}
      </div>
    </div>
  );
}

export function XCard({ d }: { d: SocialData }) {
  const domain = domainOf(d.url, d.siteName || "example.com");
  if (d.card === "summary") {
    return (
      <div className="st-card st-social st-x is-light">
        <div className="st-x-summary">
          <PreviewImage key={d.image} src={d.image} ratio={1} />
          <div className="st-social-body">
            <span className="st-social-domain">{domain}</span>
            <span className="st-social-title">{d.title || "Your page title appears here"}</span>
            {d.description && <span className="st-social-desc">{d.description}</span>}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="st-card st-social st-x is-light">
      <div style={{ position: "relative" }}>
        <PreviewImage key={d.image} src={d.image} />
        <span className="st-x-overlay">{d.title || "Your page title appears here"}</span>
      </div>
      <div className="st-social-body">
        <span className="st-social-domain">From {domain}</span>
      </div>
    </div>
  );
}

/** Generic link unfurl used by chat apps (Slack, Discord, WhatsApp): accent bar, site, title, text, image. */
export function UnfurlCard({ d }: { d: SocialData }) {
  return (
    <div className="st-card is-light">
      <div className="st-unfurl">
        <span className="st-social-domain">{d.siteName || domainOf(d.url, "example.com")}</span>
        <span className="st-social-title">{d.title || "Your page title appears here"}</span>
        {d.description && <span className="st-social-desc">{d.description}</span>}
        <PreviewImage key={d.image} src={d.image} />
      </div>
    </div>
  );
}
