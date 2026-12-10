"use client";

import { useId, useMemo } from "react";
import { Tabs } from "#shared/ui";
import {
  LANGUAGES,
  normalizeHreflang,
  parseGroupCsv,
  parsePages,
  PRESETS,
  reciprocityMatrix,
  REGIONS,
  toHttpHeader,
  toLinkTags,
  toMultiSitemap,
  toMultiTags,
  toSitemapXml,
  validateSet,
  groupRows,
  type HreflangRow,
} from "../../lib/metadesk/hreflang";
import type { Issue } from "../../lib/metadesk/util";
import { useToolState } from "../_components/metadesk/hooks";
import { Issues, OutputBlock, SelectInput, ShareStateButton, TextInput } from "../_components/metadesk/Ui";

const DEFAULTS: { rows: HreflangRow[]; selfUrl: string; csv: string; pages: string } = {
  rows: [
    { code: "en-PK", url: "https://example.com/en/" },
    { code: "ur-PK", url: "https://example.com/ur/" },
    { code: "x-default", url: "https://example.com/" },
  ],
  selfUrl: "https://example.com/en/",
  csv: "group,lang,url\nhome,en,https://example.com/en/\nhome,ur,https://example.com/ur/\nhome,x-default,https://example.com/\npricing,en,https://example.com/en/pricing/\npricing,ur,https://example.com/ur/pricing/",
  pages:
    '# https://example.com/en/\n<link rel="alternate" hreflang="en" href="https://example.com/en/" />\n<link rel="alternate" hreflang="ur" href="https://example.com/ur/" />\n\n# https://example.com/ur/\n<link rel="alternate" hreflang="ur" href="https://example.com/ur/" />',
};

function RowEditor({
  row,
  index,
  onChange,
  onRemove,
}: {
  row: HreflangRow;
  index: number;
  onChange: (r: HreflangRow) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const n = normalizeHreflang(row.code);
  const [lang, region] = row.code.split(/[-_]/);
  return (
    <div className="st-item">
      <div className="st-item-head">
        <strong>Version {index + 1}</strong>
        <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={onRemove} aria-label={`Remove version ${index + 1}`}>
          Remove
        </button>
      </div>
      <div className="st-pickers">
        <label className="tk-sr-only" htmlFor={`${id}-l`}>
          Language for version {index + 1}
        </label>
        <select id={`${id}-l`} value={LANGUAGES.some(([c]) => c === (lang ?? "").toLowerCase()) ? lang.toLowerCase() : ""} onChange={(e) => onChange({ ...row, code: e.target.value ? [e.target.value, region?.toUpperCase()].filter(Boolean).join("-") : row.code })}>
          <option value="">Pick language…</option>
          {LANGUAGES.map(([c, name]) => (
            <option key={c} value={c}>
              {name} ({c})
            </option>
          ))}
        </select>
        <label className="tk-sr-only" htmlFor={`${id}-r`}>
          Region for version {index + 1}
        </label>
        <select id={`${id}-r`} value={REGIONS.some(([c]) => c === (region ?? "").toUpperCase()) ? region.toUpperCase() : ""} onChange={(e) => onChange({ ...row, code: [lang, e.target.value].filter(Boolean).join("-") })} disabled={!lang}>
          <option value="">Any region</option>
          {REGIONS.map(([c, name]) => (
            <option key={c} value={c}>
              {name} ({c})
            </option>
          ))}
        </select>
        <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onChange({ ...row, code: "x-default" })}>
          x-default
        </button>
      </div>
      <TextInput label="Code" value={row.code} onChange={(v) => onChange({ ...row, code: v })} dir="ltr" placeholder="en-GB, zh-Hant, x-default" invalid={!n.ok && !!row.code.trim()} />
      {!n.ok && row.code.trim() && (
        <p className="tk-error" role="alert">
          {n.errors[0]}{" "}
          {n.suggestion && (
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onChange({ ...row, code: n.suggestion ?? row.code })}>
              Use {n.suggestion}
            </button>
          )}
        </p>
      )}
      <TextInput label="Absolute URL" value={row.url} onChange={(v) => onChange({ ...row, url: v })} type="url" inputMode="url" dir="ltr" placeholder="https://example.com/en/" />
    </div>
  );
}

function SinglePage() {
  const [s, patch, reset] = useToolState("seo-tags:hreflang", DEFAULTS);
  const rows = s.rows;
  const issues = useMemo(() => validateSet(rows, { selfUrl: s.selfUrl }), [rows, s.selfUrl]);
  const errors = issues.filter((i) => i.level === "error").length;
  const setRow = (i: number, r: HreflangRow) => patch({ rows: rows.map((x, k) => (k === i ? r : x)) });

  return (
    <div className="st-split">
      <div className="st-col">
        <SelectInput
          label="Start from a preset"
          value=""
          onChange={(v) => {
            const p = PRESETS.find((x) => x.label === v);
            if (p) patch({ rows: p.rows });
          }}
          options={[{ value: "", label: "Choose…" }, ...PRESETS.map((p) => ({ value: p.label, label: p.label }))]}
        />
        {rows.map((r, i) => (
          <RowEditor key={i} row={r} index={i} onChange={(nr) => setRow(i, nr)} onRemove={() => patch({ rows: rows.filter((_, k) => k !== i) })} />
        ))}
        <div className="st-btn-row">
          <button type="button" className="tk-btn" onClick={() => patch({ rows: [...rows, { code: "", url: "" }] })}>
            Add language version
          </button>
          <button type="button" className="tk-btn tk-btn-ghost" onClick={() => patch({ rows: [...rows, { code: "x-default", url: "" }] })} disabled={rows.some((r) => r.code.trim().toLowerCase() === "x-default")}>
            Add x-default
          </button>
        </div>
        <TextInput label="URL of the page these tags go on (for the self-reference check)" value={s.selfUrl} onChange={(v) => patch({ selfUrl: v })} type="url" inputMode="url" dir="ltr" />
        <div className="st-btn-row">
          <ShareStateButton state={{ rows, selfUrl: s.selfUrl }} />
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={reset}>
            Reset
          </button>
        </div>
      </div>
      <div className="st-col st-sticky">
        <Tabs
          label="Output format"
          items={[
            { id: "html", label: "HTML tags", content: <OutputBlock code={toLinkTags(rows)} language="HTML (head)" fileName="hreflang-tags.html" mime="text/html" /> },
            { id: "xml", label: "XML sitemap", content: <OutputBlock code={toSitemapXml(rows)} language="XML sitemap" fileName="sitemap-hreflang.xml" mime="application/xml" /> },
            { id: "http", label: "HTTP header", content: <OutputBlock code={toHttpHeader(rows)} language="HTTP header" fileName="hreflang-header.txt" /> },
          ]}
        />
        <h3 className="st-h">Validation {errors ? `(${errors} error${errors > 1 ? "s" : ""})` : ""}</h3>
        <Issues issues={issues} empty="All checks passed." />
        <p className="st-note">
          Every language version must list all the others and itself, and each version must use the same set. Only valid rows appear in the output.
        </p>
      </div>
    </div>
  );
}

function MultiPage() {
  const [s, patch] = useToolState("seo-tags:hreflang", DEFAULTS);
  const rows = useMemo(() => parseGroupCsv(s.csv), [s.csv]);
  const groups = useMemo(() => [...groupRows(rows)], [rows]);
  const issues: Issue[] = useMemo(
    () => groups.flatMap(([g, set]) => validateSet(set).filter((i) => i.level !== "info" && !/self-reference/.test(i.message)).map((i) => ({ ...i, message: `${g}: ${i.message}` }))),
    [groups],
  );
  const tags = useMemo(() => toMultiTags(rows), [rows]);

  const onFile = async (file: File | undefined) => {
    if (file && file.size < 5 * 1024 * 1024) patch({ csv: await file.text() });
  };

  return (
    <div className="st-col">
      <TextInput label="CSV: group,lang,url" value={s.csv} onChange={(v) => patch({ csv: v })} multiline rows={9} mono dir="ltr" hint="Rows with the same group are translations of one page. First row may be a header." />
      <div className="st-row">
        <label className="tk-btn tk-btn-ghost">
          Load CSV file
          <input type="file" accept=".csv,.txt,text/csv,text/plain" className="tk-sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
        </label>
        <span className="st-note" role="status">
          {rows.length} rows in {groups.length} page groups
        </span>
      </div>
      <Issues issues={issues} empty="Every group passes the checks." />
      <h3 className="st-h">Multilingual XML sitemap</h3>
      <OutputBlock code={toMultiSitemap(rows)} language="XML sitemap" fileName="sitemap-hreflang.xml" mime="application/xml" />
      <h3 className="st-h">Tags per page</h3>
      {tags.map((t) => (
        <details key={t.group} className="st-group">
          <summary>{t.group}</summary>
          <div className="st-group-body">
            <OutputBlock code={t.tags} language="HTML (head)" fileName={`hreflang-${t.group.replace(/[^\w-]+/g, "-")}.html`} mime="text/html" />
          </div>
        </details>
      ))}
    </div>
  );
}

function ReturnLinks() {
  const [s, patch] = useToolState("seo-tags:hreflang", DEFAULTS);
  const pages = useMemo(() => parsePages(s.pages), [s.pages]);
  const r = useMemo(() => reciprocityMatrix(pages), [pages]);
  const issues: Issue[] = [
    ...r.missing.map((m) => ({ level: "error" as const, message: `${m.to} does not link back to ${m.from}. Return links are required for hreflang to work.` })),
    ...r.selfMissing.map((u) => ({ level: "warn" as const, message: `${u} does not reference itself.` })),
    ...r.notProvided.map((u) => ({ level: "info" as const, message: `${u} is referenced but its tags were not pasted, so its return link could not be checked.` })),
  ];
  return (
    <div className="st-col">
      <TextInput
        label="Paste each page's hreflang tags"
        value={s.pages}
        onChange={(v) => patch({ pages: v })}
        multiline
        rows={12}
        mono
        dir="ltr"
        hint="Start each page with a line such as # https://example.com/en/ followed by its link tags (or its HTML head, or its Link header). Nothing is fetched."
      />
      {!pages.length && <p className="st-note">Add at least one page section to see the matrix.</p>}
      {pages.length > 0 && (
        <>
          <div className="st-table-wrap">
            <table className="st-table">
              <caption className="tk-sr-only">Which page lists which other page as an alternate</caption>
              <thead>
                <tr>
                  <th scope="col">Page lists →</th>
                  {r.urls.map((u, i) => (
                    <th key={u} scope="col" style={{ overflowWrap: "anywhere" }}>
                      {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.urls.map((u, i) => (
                  <tr key={u}>
                    <th scope="row" style={{ overflowWrap: "anywhere", textTransform: "none", letterSpacing: 0 }}>
                      {i + 1}. {u}
                    </th>
                    {r.matrix[i].map((ok, j) => (
                      <td key={j} className={ok ? "st-ok-cell" : "st-bad-cell"}>
                        <span aria-label={ok ? "Yes" : "No"}>{ok ? "Yes" : i === j ? "No (self)" : "No"}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Issues issues={issues} empty="All pages link to each other and to themselves." />
        </>
      )}
    </div>
  );
}

export function Tool() {
  return (
    <div className="st-tool">
      <Tabs
        label="Mode"
        items={[
          { id: "single", label: "Single page set", content: <SinglePage /> },
          { id: "multi", label: "Multi-page CSV", content: <MultiPage /> },
          { id: "return", label: "Return-link checker", content: <ReturnLinks /> },
        ]}
      />
    </div>
  );
}
