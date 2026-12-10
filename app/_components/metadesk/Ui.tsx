"use client";

import { lazy, Suspense, useId, type ReactNode } from "react";
import { CopyButton, useClipboard } from "#shared/ui";
import { encodeState } from "../../../lib/metadesk/share";
import { bandFor, type Band } from "../../../lib/metadesk/limits";
import type { Issue } from "../../../lib/metadesk/util";

const LazyOutputBlockBody = lazy(() => import("./OutputBlockBody"));

export function TextInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = "text",
  multiline = false,
  mono = false,
  rows,
  dir,
  invalid,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  type?: string;
  multiline?: boolean;
  mono?: boolean;
  rows?: number;
  dir?: "ltr" | "rtl" | "auto";
  invalid?: boolean;
  inputMode?: "text" | "numeric" | "url";
}) {
  const id = useId();
  return (
    <div className={`tk-field${mono ? " st-mono" : ""}`}>
      <label htmlFor={id} className="tk-field-label">
        {label}
      </label>
      <span className="tk-field-control">
        {multiline ? (
          <textarea
            id={id}
            value={value}
            rows={rows ?? 3}
            placeholder={placeholder}
            dir={dir ?? "auto"}
            aria-invalid={invalid || undefined}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
          />
        ) : (
          <input
            id={id}
            type={type}
            value={value}
            placeholder={placeholder}
            dir={dir ?? "auto"}
            inputMode={inputMode}
            aria-invalid={invalid || undefined}
            onChange={(e) => onChange(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        )}
      </span>
      {hint && <span className="tk-field-hint">{hint}</span>}
    </div>
  );
}

export function SelectInput({
  label,
  value,
  options,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="tk-field">
      <label htmlFor={id} className="tk-field-label">
        {label}
      </label>
      <span className="tk-field-control">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </span>
      {hint && <span className="tk-field-hint">{hint}</span>}
    </div>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="st-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function Segment<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="st-segment" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Group({
  title,
  children,
  open = false,
  cols2 = true,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
  cols2?: boolean;
}) {
  return (
    <details className="st-group" open={open}>
      <summary>{title}</summary>
      <div className={`st-group-body${cols2 ? " is-2" : ""}`}>{children}</div>
    </details>
  );
}

const BAND_TEXT: Record<Band, string> = {
  empty: "Empty",
  short: "Short",
  good: "Good",
  near: "Close to the limit",
  over: "Too long",
};

/** Length meter with colour band; `value` and `max` share a unit (px or characters). */
export function Meter({
  label,
  value,
  max,
  min = 0,
  unit,
  extra,
}: {
  label: string;
  value: number;
  max: number;
  min?: number;
  unit: string;
  extra?: string;
}) {
  const band = bandFor(value, max, min);
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={`st-meter st-band-${band}`}>
      <div className="st-meter-head">
        <span>
          {label}: <strong>{value}</strong> / {max} {unit}
          {extra ? ` · ${extra}` : ""}
        </span>
        <span className="st-meter-state" role="status">
          {BAND_TEXT[band]}
        </span>
      </div>
      <div className="st-meter-bar" aria-hidden="true">
        <span className="st-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const LEVEL_TEXT: Record<Issue["level"], string> = { error: "Error", warn: "Warning", info: "Tip", ok: "OK" };

export function Issues({ issues, empty = "No problems found." }: { issues: Issue[]; empty?: string }) {
  if (!issues.length)
    return (
      <ul className="st-issues" aria-live="polite">
        <li className="is-ok">
          <span className="st-issue-tag">OK</span>
          <span>{empty}</span>
        </li>
      </ul>
    );
  return (
    <ul className="st-issues" aria-live="polite">
      {issues.map((i, n) => (
        <li key={`${i.path ?? ""}-${n}`} className={`is-${i.level}`}>
          <span className="st-issue-tag">{LEVEL_TEXT[i.level]}</span>
          <span>{i.message}</span>
        </li>
      ))}
    </ul>
  );
}

export function OutputBlock({
  code,
  language,
  fileName,
  mime = "text/plain",
}: {
  code: string;
  language: string;
  fileName: string;
  mime?: string;
}) {
  return (
    <Suspense fallback={<pre className="tk-code">{code || "(nothing to output yet)"}</pre>}>
      <LazyOutputBlockBody code={code} language={language} fileName={fileName} mime={mime} />
    </Suspense>
  );
}

/** Copies a link that restores the current text fields (never image data). */
export function ShareStateButton({ state }: { state: object }) {
  const { copy, copied } = useClipboard();
  return (
    <button
      type="button"
      className="tk-btn tk-btn-ghost tk-btn-sm"
      onClick={() => void copy(`${window.location.origin}${window.location.pathname}#s=${encodeState(state)}`)}
    >
      {copied ? "Link copied!" : "Copy share link"}
    </button>
  );
}

export { CopyButton };

export interface RepeatField {
  key: string;
  label: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

/** Repeatable group of small forms (shortcuts, screenshots, ...). */
export function RepeatList({
  label,
  itemLabel,
  items,
  fields,
  onChange,
  empty,
}: {
  label: string;
  itemLabel: string;
  items: Record<string, string>[];
  fields: RepeatField[];
  onChange: (items: Record<string, string>[]) => void;
  empty?: string;
}) {
  return (
    <div className="st-col st-span">
      <p className="st-pickers-label">{label}</p>
      {!items.length && empty && <p className="st-note">{empty}</p>}
      {items.map((item, i) => (
        <div className="st-item" key={i}>
          <div className="st-item-head">
            <strong>
              {itemLabel} {i + 1}
            </strong>
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label={`Remove ${itemLabel.toLowerCase()} ${i + 1}`}>
              Remove
            </button>
          </div>
          {fields.map((f) =>
            f.options ? (
              <SelectInput key={f.key} label={f.label} value={item[f.key] ?? ""} options={f.options} onChange={(v) => onChange(items.map((it, k) => (k === i ? { ...it, [f.key]: v } : it)))} />
            ) : (
              <TextInput key={f.key} label={f.label} value={item[f.key] ?? ""} placeholder={f.placeholder} dir="ltr" onChange={(v) => onChange(items.map((it, k) => (k === i ? { ...it, [f.key]: v } : it)))} />
            ),
          )}
        </div>
      ))}
      <div className="st-btn-row">
        <button type="button" className="tk-btn tk-btn-ghost" onClick={() => onChange([...items, {}])}>
          Add {itemLabel.toLowerCase()}
        </button>
      </div>
    </div>
  );
}
