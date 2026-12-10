/** RFC 4180 style CSV parser (quotes, escaped quotes, CRLF, embedded newlines). */
export function parseCsv(text: string, delimiter?: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const d =
    delimiter ??
    (firstLine.includes("\t") ? "\t" : firstLine.split(";").length > firstLine.split(",").length ? ";" : ",");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === d) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((r) =>
      r
        .map((v) => {
          let s = String(v);
          // Neutralise spreadsheet formulas.
          if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`;
          return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\r\n");
}

/** Maps CSV rows to objects; the first row is a header when it names any wanted column. */
export function csvToRecords<K extends string>(rows: string[][], columns: readonly K[]): Record<K, string>[] {
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const hasHeader = columns.some((c) => head.includes(c.toLowerCase()));
  const index = columns.map((c, i) => (hasHeader ? head.indexOf(c.toLowerCase()) : i));
  return (hasHeader ? rows.slice(1) : rows).map((r) => {
    const out = {} as Record<K, string>;
    columns.forEach((c, i) => {
      out[c] = index[i] >= 0 ? (r[index[i]] ?? "").trim() : "";
    });
    return out;
  });
}
