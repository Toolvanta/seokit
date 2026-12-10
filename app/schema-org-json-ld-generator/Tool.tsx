"use client";

import { useMemo, useState } from "react";
import { Tabs } from "#shared/ui";
import {
  buildSchema,
  composeGraph,
  extractJsonLd,
  parseQaText,
  SCHEMA_TYPES,
  schemaDef,
  toScriptTag,
  validateSchema,
  type FieldDef,
  type Item,
  type SchemaData,
} from "../../lib/metadesk/schema";
import type { Issue } from "../../lib/metadesk/util";
import { useToolState } from "../_components/metadesk/hooks";
import { Check, CopyButton, Issues, OutputBlock, SelectInput, ShareStateButton, TextInput } from "../_components/metadesk/Ui";

interface Entity {
  uid: string;
  type: string;
  data: SchemaData;
}

const DEFAULTS: { entities: Entity[]; active: number; graph: boolean; paste: string } = {
  entities: [
    {
      uid: "e1",
      type: "faq",
      data: {
        faqs: [
          { name: "What is JSON-LD?", text: "JSON-LD is a way to describe the content of a page to search engines using a script tag with structured JSON." },
          { name: "Where do I put it?", text: "Place the script tag in the head or body of the page. Google reads both." },
        ],
      },
    },
  ],
  active: 0,
  graph: true,
  paste: "",
};

function FieldEditor({ def, value, onChange }: { def: FieldDef; value: string; onChange: (v: string) => void }) {
  const label = def.req ? `${def.label} (required)` : def.label;
  if (def.kind === "select")
    return <SelectInput label={label} value={value || def.options?.[0]?.value || ""} options={def.options ?? []} onChange={onChange} hint={def.hint} />;
  return (
    <TextInput
      label={label}
      value={value}
      onChange={onChange}
      multiline={def.kind === "textarea"}
      rows={def.kind === "textarea" ? 3 : undefined}
      type={def.kind === "url" ? "url" : "text"}
      inputMode={def.kind === "url" ? "url" : def.kind === "number" ? "numeric" : undefined}
      dir="ltr"
      placeholder={def.placeholder}
      hint={def.hint}
    />
  );
}

function ItemsEditor({ def, items, onChange }: { def: FieldDef; items: Item[]; onChange: (items: Item[]) => void }) {
  const [qa, setQa] = useState("");
  const sub = def.items ?? [];
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="st-col st-span">
      <p className="st-pickers-label">{def.label}</p>
      {items.map((item, i) => (
        <div className="st-item" key={i}>
          <div className="st-item-head">
            <strong>
              {def.itemLabel ?? "Item"} {i + 1}
            </strong>
            <div className="st-btn-row">
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${def.itemLabel ?? "item"} ${i + 1} up`}>
                Up
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${def.itemLabel ?? "item"} ${i + 1} down`}>
                Down
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label={`Remove ${def.itemLabel ?? "item"} ${i + 1}`}>
                Remove
              </button>
            </div>
          </div>
          {sub.map((s) => (
            <FieldEditor key={s.key} def={s} value={item[s.key] ?? ""} onChange={(v) => onChange(items.map((it, k) => (k === i ? { ...it, [s.key]: v } : it)))} />
          ))}
        </div>
      ))}
      <div className="st-btn-row">
        <button type="button" className="tk-btn tk-btn-ghost" onClick={() => onChange([...items, {}])}>
          Add {(def.itemLabel ?? "item").toLowerCase()}
        </button>
      </div>
      {def.key === "faqs" && (
        <details>
          <summary>Import questions and answers from pasted text</summary>
          <TextInput
            label="Q/A text"
            value={qa}
            onChange={setQa}
            multiline
            rows={6}
            placeholder={"Q: What is it?\nA: A tool.\n\nQ: Is it free?\nA: Yes."}
            hint="Use Q:/A: lines, or separate pairs with a blank line (first line = question)."
          />
          <button
            type="button"
            className="tk-btn"
            disabled={!qa.trim()}
            onClick={() => {
              onChange([...items, ...parseQaText(qa)]);
              setQa("");
            }}
          >
            Add pairs
          </button>
        </details>
      )}
    </div>
  );
}

function Generator() {
  const [s, patch, reset] = useToolState("seo-tags:schema", DEFAULTS);
  const entities = s.entities.length ? s.entities : DEFAULTS.entities;
  const active = Math.min(s.active, entities.length - 1);
  const ent = entities[active];
  const def = schemaDef(ent.type) ?? SCHEMA_TYPES[0];
  const [addType, setAddType] = useState("organization");

  const setEntities = (next: Entity[], nextActive = active) => patch({ entities: next, active: Math.max(0, Math.min(nextActive, next.length - 1)) });
  const setData = (key: string, value: string | Item[]) =>
    setEntities(entities.map((e, i) => (i === active ? { ...e, data: { ...e.data, [key]: value } } : e)));

  const built = useMemo(() => entities.map((e) => buildSchema(e.type, e.data)), [entities]);
  const asGraph = s.graph && built.length > 1;
  const output = useMemo(() => {
    if (built.length === 1) return toScriptTag(built[0]);
    if (asGraph) return toScriptTag(composeGraph(built));
    return built.map((b) => toScriptTag(b)).join("\n");
  }, [built, asGraph]);
  const issues: Issue[] = useMemo(
    () => (asGraph ? validateSchema(composeGraph(built)) : built.flatMap((b, i) => validateSchema(b, built.length > 1 ? `[${i}]` : ""))),
    [built, asGraph],
  );
  const errors = issues.filter((i) => i.level === "error").length;

  return (
    <div className="st-split">
      <div className="st-col">
        <div className="st-row" role="group" aria-label="Entities in this markup">
          {entities.map((e, i) => (
            <button
              key={e.uid}
              type="button"
              className={i === active ? "tk-btn" : "tk-btn tk-btn-ghost"}
              aria-pressed={i === active}
              onClick={() => patch({ active: i })}
            >
              {i + 1}. {schemaDef(e.type)?.label.split(" (")[0] ?? e.type}
            </button>
          ))}
        </div>
        <div className="st-row">
          <SelectInput label="Add another entity" value={addType} onChange={setAddType} options={SCHEMA_TYPES.map((t) => ({ value: t.id, label: t.label }))} />
          <button
            type="button"
            className="tk-btn tk-btn-ghost"
            onClick={() => setEntities([...entities, { uid: `e${Date.now().toString(36)}`, type: addType, data: {} }], entities.length)}
          >
            Add
          </button>
          <button type="button" className="tk-btn tk-btn-ghost" disabled={entities.length < 2} onClick={() => setEntities(entities.filter((_, i) => i !== active), 0)}>
            Remove current
          </button>
        </div>
        <SelectInput
          label="Schema type of the current entity"
          value={ent.type}
          onChange={(v) => setEntities(entities.map((e, i) => (i === active ? { ...e, type: v } : e)))}
          options={SCHEMA_TYPES.map((t) => ({ value: t.id, label: t.label }))}
        />
        <div className="st-group-body is-2" style={{ padding: 0 }}>
          {def.fields.map((f) =>
            f.kind === "items" ? (
              <ItemsEditor key={`${ent.uid}-${f.key}`} def={f} items={Array.isArray(ent.data[f.key]) ? (ent.data[f.key] as Item[]) : [{}]} onChange={(items) => setData(f.key, items)} />
            ) : (
              <FieldEditor key={`${ent.uid}-${f.key}`} def={f} value={typeof ent.data[f.key] === "string" ? (ent.data[f.key] as string) : ""} onChange={(v) => setData(f.key, v)} />
            ),
          )}
          <div className="st-span">
            <TextInput
              label="@id (to link entities in a graph)"
              value={typeof ent.data.id === "string" ? ent.data.id : ""}
              onChange={(v) => setData("id", v)}
              dir="ltr"
              placeholder="https://example.com/#organization"
              hint="Other entities can reference this with an @id field (see the article publisher and WebSite fields)."
            />
          </div>
        </div>
        <div className="st-btn-row">
          <ShareStateButton state={{ entities, active, graph: s.graph }} />
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      <div className="st-col st-sticky">
        <h2 className="st-h">JSON-LD output</h2>
        {entities.length > 1 && <Check label="Combine entities in one @graph" checked={s.graph} onChange={(v) => patch({ graph: v })} />}
        <OutputBlock code={output} language="HTML + JSON-LD" fileName="structured-data.html" mime="text/html" />
        <div className="st-btn-row">
          <a className="tk-btn tk-btn-ghost tk-btn-sm" href="https://search.google.com/test/rich-results" target="_blank" rel="noopener noreferrer">
            Open Google Rich Results Test
          </a>
          <CopyButton text={JSON.stringify(asGraph ? composeGraph(built) : built.length === 1 ? built[0] : built, null, 2)} label="Copy JSON only" />
        </div>
        <p className="st-note">The Rich Results Test is a separate Google page: copy the code above and paste it there. Nothing is sent from this tool.</p>
        <h3 className="st-h">
          Validation {errors ? `(${errors} error${errors > 1 ? "s" : ""})` : ""}
        </h3>
        <Issues issues={issues} empty="No problems found against the required and recommended properties." />
      </div>
    </div>
  );
}

function PasteValidate() {
  const [s, patch] = useToolState("seo-tags:schema", DEFAULTS);
  const blocks = useMemo(() => extractJsonLd(s.paste), [s.paste]);
  const formatted = blocks.length === 1 && blocks[0].value !== undefined ? JSON.stringify(blocks[0].value, null, 2) : "";

  return (
    <div className="st-col">
      <TextInput
        label="Paste JSON-LD or the full page HTML"
        value={s.paste}
        onChange={(v) => patch({ paste: v })}
        multiline
        rows={12}
        mono
        dir="ltr"
        placeholder={'{ "@context": "https://schema.org", "@type": "Organization", "name": "Acme" }'}
        hint="Every application/ld+json block is parsed and checked in your browser. Edit the text and the results update."
      />
      {s.paste.trim() && !blocks.length && <p className="tk-error" role="alert">No JSON-LD found. Paste a JSON object or HTML that contains a script type=&quot;application/ld+json&quot; block.</p>}
      {blocks.map((b, i) => {
        const issues: Issue[] = b.error
          ? [{ level: "error", message: `Invalid JSON at line ${b.error.line}, column ${b.error.column}: ${b.error.message}` }]
          : validateSchema(b.value);
        return (
          <section className="st-col" key={i} aria-label={`JSON-LD block ${i + 1}`}>
            <h3 className="st-h">Block {i + 1}</h3>
            <Issues issues={issues} empty="Valid JSON-LD with no problems found." />
          </section>
        );
      })}
      {formatted && (
        <div className="st-col">
          <div className="st-btn-row">
            <button type="button" className="tk-btn tk-btn-ghost" onClick={() => patch({ paste: formatted })}>
              Pretty-print the pasted JSON
            </button>
          </div>
          <OutputBlock code={toScriptTag(blocks[0].value)} language="HTML + JSON-LD" fileName="structured-data.html" mime="text/html" />
        </div>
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
          { id: "gen", label: "Generator", content: <Generator /> },
          { id: "paste", label: "Paste & validate", content: <PasteValidate /> },
        ]}
      />
    </div>
  );
}
