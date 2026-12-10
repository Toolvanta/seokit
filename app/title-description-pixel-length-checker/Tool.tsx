"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Tabs } from "#shared/ui";
import { downloadText } from "#shared/core";
import { LIMITS } from "../../lib/metadesk/limits";
import { bulkCheck, snippetMetrics, type Device } from "../../lib/metadesk/serp";
import { csvToRecords, parseCsv, toCsv } from "../../lib/metadesk/csv";
import { useMeasurer, useToolState } from "../_components/metadesk/hooks";
import { Check, Meter, Segment, ShareStateButton, TextInput } from "../_components/metadesk/Ui";
import { NO_EXTRAS, SerpPreview, type SerpExtras } from "../_components/metadesk/Previews";

const DEFAULTS = {
  url: "https://www.example.com/blog/seo-checklist",
  title: "SEO Checklist for 2026: 25 Steps to Rank Higher | Example",
  description:
    "Follow this practical SEO checklist to fix technical issues, write better titles and descriptions, and earn more clicks from Google search results.",
  titleB: "The SEO Checklist: 25 Steps That Actually Move Rankings",
  descriptionB: "A short, practical checklist for better titles, descriptions and technical SEO.",
  device: "desktop",
  both: true,
  dark: false,
  query: "seo checklist",
  datePrefix: "",
  compare: false,
  rating: false,
  price: false,
  faq: false,
  sitelinks: false,
  titleLimit: "",
  descLimit: "",
  bulk: "url,title,description\nhttps://example.com/,Example Domain - Home,This domain is for use in illustrative examples in documents.\nhttps://example.com/about,About,",
};

function num(v: string): number | undefined {
  const n = Number(v);
  return v.trim() !== "" && Number.isFinite(n) && n > 0 ? n : undefined;
}

export function Tool() {
  const [s, patch, reset] = useToolState("seo-tags:snippet", DEFAULTS);
  const measurer = useMeasurer();
  const [onlyFailing, setOnlyFailing] = useState(false);
  const [fileMsg, setFileMsg] = useState("");
  const set = <K extends keyof typeof DEFAULTS>(k: K, v: (typeof DEFAULTS)[K]) => patch({ [k]: v } as Partial<typeof DEFAULTS>);

  const device = s.device === "mobile" ? "mobile" : "desktop";
  const devices: Device[] = s.both ? ["desktop", "mobile"] : [device];
  const extras: SerpExtras = { ...NO_EXTRAS, rating: s.rating, price: s.price, faq: s.faq, sitelinks: s.sitelinks };
  const tLimit = num(s.titleLimit);
  const dLimit = num(s.descLimit);

  const m = snippetMetrics(s.title.trim(), s.description.trim(), device, measurer, { titlePx: tLimit, descPx: dLimit });
  const maxT = tLimit ?? LIMITS.serp.titlePx[device];
  const maxD = dLimit ?? LIMITS.serp.descPx[device];

  const bulkRows = useMemo(() => csvToRecords(parseCsv(s.bulk), ["url", "title", "description"]), [s.bulk]);
  const bulk = useMemo(() => bulkCheck(bulkRows, device, measurer), [bulkRows, device, measurer]);
  const failing = bulk.filter((r) => !r.pass).length;
  const shown = onlyFailing ? bulk.filter((r) => !r.pass) : bulk;

  const exportIssues = () => {
    const rows: (string | number)[][] = [["url", "title", "title_px", "description", "description_px", "issues"]];
    for (const r of bulk) if (!r.pass) rows.push([r.url, r.title, r.titlePx, r.description, r.descPx, r.issues.join("; ")]);
    downloadText(toCsv(rows), "snippet-issues.csv", "text/csv");
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFileMsg("That file is over 5 MB. Split it into smaller CSV files.");
      return;
    }
    set("bulk", await file.text());
    setFileMsg(`Loaded ${file.name}.`);
  };

  const preview = (title: string, description: string, label?: string) => (
    <div className="st-col">
      {label && <p className="st-h">{label}</p>}
      {devices.map((d) => (
        <SerpPreview
          key={d}
          url={s.url}
          title={title}
          description={description}
          device={d}
          dark={s.dark}
          query={s.query}
          datePrefix={s.datePrefix}
          extras={extras}
          measurer={measurer}
          limits={{ titlePx: tLimit, descPx: dLimit }}
          showTruncation={d === devices[0]}
        />
      ))}
    </div>
  );

  const single = (
    <div className="st-split">
      <div className="st-col">
        <TextInput label="Page URL" value={s.url} onChange={(v) => set("url", v)} type="url" inputMode="url" dir="ltr" placeholder="https://example.com/blog/post" />
        <TextInput label="Title" value={s.title} onChange={(v) => set("title", v)} />
        <Meter
          label="Title"
          value={m.titlePx}
          max={maxT}
          min={200}
          unit="px"
          extra={`${m.titleChars} characters${m.title.truncated ? " · cut after: “" + m.title.visible + "”" : ""}`}
        />
        <TextInput label="Meta description" value={s.description} onChange={(v) => set("description", v)} multiline rows={3} />
        <Meter
          label="Description"
          value={m.descPx}
          max={maxD}
          min={300}
          unit="px"
          extra={`${m.descChars} characters${m.description.truncated ? " · cut after: “" + m.description.visible + "”" : ""}`}
        />
        {s.compare && (
          <>
            <TextInput label="Variant B title" value={s.titleB} onChange={(v) => set("titleB", v)} />
            <TextInput label="Variant B description" value={s.descriptionB} onChange={(v) => set("descriptionB", v)} multiline rows={3} />
          </>
        )}
        <TextInput label="Search query (bolds matching words)" value={s.query} onChange={(v) => set("query", v)} />
        <TextInput label="Date prefix (optional)" value={s.datePrefix} onChange={(v) => set("datePrefix", v)} placeholder="Dec 3, 2026" />
        <fieldset className="st-col" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="st-pickers-label">Rich result add-ons (need structured data)</legend>
          <div className="st-row">
            <Check label="Star rating" checked={s.rating} onChange={(v) => set("rating", v)} />
            <Check label="Price" checked={s.price} onChange={(v) => set("price", v)} />
            <Check label="FAQ dropdowns" checked={s.faq} onChange={(v) => set("faq", v)} />
            <Check label="Sitelinks" checked={s.sitelinks} onChange={(v) => set("sitelinks", v)} />
          </div>
          <p className="st-note">
            These show what structured data can add. Generate it with the <Link href="/schema-org-json-ld-generator/">schema JSON-LD generator</Link>.
          </p>
        </fieldset>
        <details className="st-group">
          <summary>Pixel limits (advanced)</summary>
          <div className="st-group-body is-2">
            <TextInput label="Title limit (px)" value={s.titleLimit} onChange={(v) => set("titleLimit", v)} inputMode="numeric" placeholder={String(LIMITS.serp.titlePx[device])} />
            <TextInput label="Description limit (px)" value={s.descLimit} onChange={(v) => set("descLimit", v)} inputMode="numeric" placeholder={String(LIMITS.serp.descPx[device])} hint={`Defaults verified ${LIMITS.lastVerified}. Google changes them without notice.`} />
          </div>
        </details>
      </div>
      <div className="st-col st-sticky">
        <div className="st-row">
          <Segment
            label="Device"
            value={s.both ? "both" : device}
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "mobile", label: "Mobile" },
              { value: "both", label: "Both" },
            ]}
            onChange={(v) => patch({ both: v === "both", device: v === "mobile" ? "mobile" : "desktop" })}
          />
          <Check label="Dark mode" checked={s.dark} onChange={(v) => set("dark", v)} />
          <Check label="Compare B" checked={s.compare} onChange={(v) => set("compare", v)} />
        </div>
        {s.compare ? (
          <div className="st-col">
            {preview(s.title, s.description, "Variant A")}
            {preview(s.titleB, s.descriptionB, "Variant B")}
          </div>
        ) : (
          preview(s.title, s.description)
        )}
        <p className="st-note">
          This is a model, not a guarantee: Google often rewrites titles and descriptions to match the query and the page content.
        </p>
        <div className="st-btn-row">
          <ShareStateButton state={{ ...s, bulk: "" }} />
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={reset}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );

  const bulkView = (
    <div className="st-col">
      <TextInput
        label="CSV: url,title,description"
        value={s.bulk}
        onChange={(v) => set("bulk", v)}
        multiline
        rows={8}
        mono
        dir="ltr"
        hint="Paste rows or load a file. Quote fields that contain commas. Processed in your browser."
      />
      <div className="st-row">
        <label className="tk-btn tk-btn-ghost">
          Load CSV file
          <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" className="tk-sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
        </label>
        <Check label="Show only failing rows" checked={onlyFailing} onChange={setOnlyFailing} />
        <button type="button" className="tk-btn" onClick={exportIssues} disabled={failing === 0}>
          Export issues CSV
        </button>
      </div>
      {fileMsg && (
        <p className="st-note" role="status">
          {fileMsg}
        </p>
      )}
      <p className="st-note" role="status">
        {bulk.length} pages checked for {device}: {bulk.length - failing} pass, {failing} need attention.
      </p>
      <div className="st-table-wrap">
        <table className="st-table">
          <caption className="tk-sr-only">Bulk snippet check results</caption>
          <thead>
            <tr>
              <th scope="col">Result</th>
              <th scope="col">URL</th>
              <th scope="col">Title px</th>
              <th scope="col">Desc px</th>
              <th scope="col">Issues</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={`${r.url}-${i}`}>
                <td className={r.pass ? "st-pass" : "st-fail"}>{r.pass ? "Pass" : "Fix"}</td>
                <td style={{ overflowWrap: "anywhere" }}>{r.url || "(no URL)"}</td>
                <td className="st-num">
                  {r.titlePx} ({r.titleChars})
                </td>
                <td className="st-num">
                  {r.descPx} ({r.descChars})
                </td>
                <td>{r.issues.join("; ") || "None"}</td>
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={5}>No rows to show.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="st-tool">
      <Tabs
        label="Mode"
        items={[
          { id: "single", label: "Single page", content: single },
          { id: "bulk", label: "Bulk CSV check", content: bulkView },
        ]}
      />
    </div>
  );
}
