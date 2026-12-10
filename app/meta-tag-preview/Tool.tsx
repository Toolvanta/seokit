"use client";

import { useEffect, useMemo, useState } from "react";
import { Tabs } from "#shared/ui";
import { formatBytes } from "#shared/core";
import {
  analyzeFields,
  buildHeadTags,
  DEFAULT_META,
  descPx,
  FLAVOURS,
  ogImageVerdict,
  parseHeadHtml,
  resolveFields,
  titleCase,
  titlePx,
  type Flavour,
  type MetaFields,
  type ParseResult,
} from "../../lib/metadesk/meta";
import { LIMITS } from "../../lib/metadesk/limits";
import { useMeasurer, useToolState } from "../_components/metadesk/hooks";
import { Check, CopyButton, Group, Issues, Meter, OutputBlock, SelectInput, ShareStateButton, TextInput } from "../_components/metadesk/Ui";
import { FacebookCard, SerpPreview, UnfurlCard, XCard, type SocialData } from "../_components/metadesk/Previews";

interface LocalImage {
  url: string;
  bytes: number;
  name: string;
}

const BOOKMARKLET =
  "javascript:(()=>{navigator.clipboard.writeText(document.head.outerHTML).then(()=>alert('Head HTML copied. Paste it into the importer.'))})()";

function OgImageChecker({
  src,
  bytes,
  fileName,
  onUseSize,
}: {
  src: string;
  bytes: number;
  fileName: string;
  onUseSize: (w: number, h: number) => void;
}) {
  const [dims, setDims] = useState<{ src: string; w: number; h: number } | null>(null);
  const [failed, setFailed] = useState("");
  const [safe, setSafe] = useState(false);

  useEffect(() => {
    if (!src || !(/^blob:/i.test(src) || /^https?:\/\//i.test(src))) return;
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (live) {
        setFailed("");
        setDims({ src, w: img.naturalWidth, h: img.naturalHeight });
      }
    };
    img.onerror = () => {
      if (live) setFailed(src);
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);

  if (!src) return <p className="st-note">Enter an og:image URL above or choose a local file to check its size, ratio and crop safe zone.</p>;
  if (!/^blob:/i.test(src) && !/^https?:\/\//i.test(src))
    return <p className="st-note">Use an absolute https:// URL (or a local file) to run the image check.</p>;
  if (failed === src)
    return <p className="tk-error" role="alert">Could not load the image. The URL may be a 404, block hotlinking, or not be an image.</p>;
  if (!dims || dims.src !== src) return <p className="st-note" role="status">Loading image…</p>;
  const v = ogImageVerdict(dims.w, dims.h, bytes);
  return (
    <div className="st-col">
      <p className="st-note" role="status">
        {fileName ? `${fileName}: ` : ""}
        {dims.w} × {dims.h}px · ratio {v.ratio.toFixed(2)}:1 {bytes ? `· ${formatBytes(bytes)}` : "· file size unknown for remote URLs"}
      </p>
      <Issues
        issues={v.messages.map((message) => ({ level: v.level === "ok" ? "ok" : v.level === "warn" ? "warn" : "error", message }))}
      />
      <div className="st-row">
        <Check label="Show square-crop safe zone" checked={safe} onChange={setSafe} />
        <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onUseSize(dims.w, dims.h)}>
          Use these dimensions
        </button>
      </div>
      <div className="st-img" style={{ aspectRatio: String(dims.w / dims.h), maxWidth: 420 }}>
        <img src={src} alt="Open Graph image under test" />
        {safe && (
          <span
            className="st-safezone"
            style={{ aspectRatio: "1 / 1", height: "100%", left: "50%" }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}

export function Tool() {
  const [f, patch, reset] = useToolState<MetaFields>("seo-tags:meta", DEFAULT_META);
  const measurer = useMeasurer();
  const [flavour, setFlavour] = useState<Flavour>("html");
  const [keyword, setKeyword] = useState("");
  const [importText, setImportText] = useState("");
  const [imported, setImported] = useState<ParseResult | null>(null);
  const [local, setLocal] = useState<LocalImage | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(
    () => () => {
      if (local) URL.revokeObjectURL(local.url);
    },
    [local],
  );

  const r = useMemo(() => resolveFields(f), [f]);
  const issues = useMemo(() => analyzeFields(f, { keyword, measurer }), [f, keyword, measurer]);
  const code = useMemo(() => buildHeadTags(f, flavour), [f, flavour]);
  const flavourInfo = FLAVOURS.find((x) => x.value === flavour) ?? FLAVOURS[0];

  const set = <K extends keyof MetaFields>(k: K, v: MetaFields[K]) => patch({ [k]: v } as Partial<MetaFields>);
  const tPx = titlePx(f.title, measurer);
  const dPx = descPx(f.description, measurer);
  const dChars = Array.from(f.description).length;
  const ogImageSrc = local?.url ?? r.ogImage;
  const social: SocialData = {
    title: r.ogTitle,
    description: r.ogDescription,
    url: r.ogUrl,
    image: ogImageSrc,
    siteName: f.siteName,
    card: f.twitterCard,
  };
  const xData: SocialData = {
    ...social,
    title: r.twitterTitle,
    description: r.twitterDescription,
    image: local?.url ?? r.twitterImage,
  };

  const doImport = () => {
    const res = parseHeadHtml(importText);
    setImported(res);
    if (res.tags.length) patch({ ...DEFAULT_META, ...res.fields });
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    setLocal({ url: URL.createObjectURL(file), bytes: file.size, name: file.name });
  };

  return (
    <div className="st-tool">
      <details className="st-group">
        <summary>Import existing tags (paste a page&apos;s HTML or &lt;head&gt;)</summary>
        <div className="st-group-body">
          <TextInput
            label="Page HTML or head block"
            value={importText}
            onChange={setImportText}
            multiline
            rows={6}
            mono
            dir="ltr"
            placeholder={'<head>\n  <title>My page</title>\n  <meta name="description" content="..." />\n</head>'}
            hint="Parsed in your browser. Nothing is fetched or uploaded: this tool cannot read other sites."
          />
          <div className="st-btn-row">
            <button type="button" className="tk-btn" onClick={doImport} disabled={!importText.trim()}>
              Import tags
            </button>
          </div>
          {imported && (
            <div aria-live="polite">
              <p className="st-h">Import report</p>
              <Issues issues={imported.issues} empty="Imported with no conflicts found." />
            </div>
          )}
          <details>
            <summary>Bookmarklet: copy the head of any page you are viewing</summary>
            <p className="st-note">
              Create a browser bookmark, paste this as its URL, then click it on the page you want to check. It copies that page&apos;s
              <code> &lt;head&gt;</code> to your clipboard for pasting above.
            </p>
            <pre className="st-pre">{BOOKMARKLET}</pre>
            <CopyButton text={BOOKMARKLET} label="Copy bookmarklet" />
          </details>
        </div>
      </details>

      <div className="st-split">
        <div className="st-col">
          <Group title="Basics" open cols2={false}>
            <div className="st-col">
              <TextInput label="Title" value={f.title} onChange={(v) => set("title", v)} placeholder="Page title | Brand" />
              <Meter label="Width" value={tPx} max={LIMITS.serp.titlePx.desktop} min={200} unit="px" extra={`${Array.from(f.title).length} characters`} />
              <div className="st-row">
                <TextInput label="Target keyword (optional)" value={keyword} onChange={setKeyword} hint="Used only for the keyword-at-start hint." />
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => set("title", titleCase(f.title))} disabled={!f.title}>
                  Title Case
                </button>
              </div>
            </div>
            <div className="st-col">
              <TextInput label="Description" value={f.description} onChange={(v) => set("description", v)} multiline placeholder="One or two sentences that make people click." />
              <Meter label="Width" value={dPx} max={LIMITS.serp.descPx.desktop} min={300} unit="px" extra={`${dChars} characters (aim for ${LIMITS.serp.descCharsMin}–${LIMITS.serp.descCharsMax})`} />
            </div>
            <TextInput label="Canonical URL" value={f.canonical} onChange={(v) => set("canonical", v)} type="url" inputMode="url" dir="ltr" placeholder="https://example.com/page" />
          </Group>

          <Group title="Robots, viewport and other head tags">
            <Check label="noindex (keep out of search results)" checked={f.noindex} onChange={(v) => set("noindex", v)} />
            <Check label="nofollow (do not follow links)" checked={f.nofollow} onChange={(v) => set("nofollow", v)} />
            <SelectInput
              label="max-image-preview"
              value={f.maxImagePreview}
              onChange={(v) => set("maxImagePreview", v as MetaFields["maxImagePreview"])}
              options={[
                { value: "", label: "Not set" },
                { value: "large", label: "large" },
                { value: "standard", label: "standard" },
                { value: "none", label: "none" },
              ]}
            />
            <TextInput label="max-snippet" value={f.maxSnippet} onChange={(v) => set("maxSnippet", v)} inputMode="numeric" placeholder="-1" hint="Characters; -1 means no limit." />
            <TextInput label="Viewport" value={f.viewport} onChange={(v) => set("viewport", v)} dir="ltr" hint="Leave empty to omit." />
            <TextInput label="Theme colour" value={f.themeColor} onChange={(v) => set("themeColor", v)} dir="ltr" placeholder="#0b5fff" />
            <TextInput label="Author" value={f.author} onChange={(v) => set("author", v)} />
            <TextInput label="Language (html lang)" value={f.lang} onChange={(v) => set("lang", v)} dir="ltr" placeholder="en" />
            <Check label="Include charset (utf-8)" checked={f.charset} onChange={(v) => set("charset", v)} />
          </Group>

          <Group title="Open Graph (Facebook, LinkedIn, chat apps)" open>
            <TextInput label="og:site_name" value={f.siteName} onChange={(v) => set("siteName", v)} />
            <SelectInput
              label="og:type"
              value={f.ogType}
              onChange={(v) => set("ogType", v)}
              options={["website", "article", "product", "profile", "video.other", "music.song"].map((v) => ({ value: v, label: v }))}
            />
            <TextInput label="og:title" value={f.ogTitle} onChange={(v) => set("ogTitle", v)} placeholder={f.title} hint="Empty = uses the page title." />
            <TextInput label="og:url" value={f.ogUrl} onChange={(v) => set("ogUrl", v)} placeholder={f.canonical} dir="ltr" hint="Empty = uses the canonical URL." />
            <div className="st-span">
              <TextInput label="og:description" value={f.ogDescription} onChange={(v) => set("ogDescription", v)} multiline rows={2} placeholder={f.description} hint="Empty = uses the meta description." />
            </div>
            <div className="st-span">
              <TextInput label="og:image (absolute URL)" value={f.ogImage} onChange={(v) => set("ogImage", v)} type="url" inputMode="url" dir="ltr" placeholder="https://example.com/og.png" hint={`Best: ${LIMITS.og.imageRecommended.width} x ${LIMITS.og.imageRecommended.height}px, under 5 MB.`} />
            </div>
            <TextInput label="og:image:alt" value={f.ogImageAlt} onChange={(v) => set("ogImageAlt", v)} />
            <TextInput label="og:locale" value={f.ogLocale} onChange={(v) => set("ogLocale", v)} dir="ltr" placeholder="en_GB" />
            <TextInput label="og:image:width" value={f.ogImageWidth} onChange={(v) => set("ogImageWidth", v)} inputMode="numeric" placeholder="1200" />
            <TextInput label="og:image:height" value={f.ogImageHeight} onChange={(v) => set("ogImageHeight", v)} inputMode="numeric" placeholder="630" />
          </Group>

          <Group title="Twitter / X card">
            <SelectInput
              label="Card type"
              value={f.twitterCard}
              onChange={(v) => set("twitterCard", v as MetaFields["twitterCard"])}
              options={[
                { value: "summary_large_image", label: "summary_large_image" },
                { value: "summary", label: "summary" },
              ]}
            />
            <TextInput label="twitter:site" value={f.twitterSite} onChange={(v) => set("twitterSite", v)} dir="ltr" placeholder="@brand" />
            <TextInput label="twitter:creator" value={f.twitterCreator} onChange={(v) => set("twitterCreator", v)} dir="ltr" placeholder="@author" />
            <TextInput label="twitter:title" value={f.twitterTitle} onChange={(v) => set("twitterTitle", v)} placeholder={r.ogTitle} hint="Empty = uses og:title." />
            <div className="st-span">
              <TextInput label="twitter:description" value={f.twitterDescription} onChange={(v) => set("twitterDescription", v)} multiline rows={2} placeholder={r.ogDescription} />
            </div>
            <TextInput label="twitter:image" value={f.twitterImage} onChange={(v) => set("twitterImage", v)} type="url" inputMode="url" dir="ltr" placeholder={r.ogImage} hint="Empty = uses og:image." />
            <TextInput label="twitter:image:alt" value={f.twitterImageAlt} onChange={(v) => set("twitterImageAlt", v)} placeholder={r.ogImageAlt} />
          </Group>

          <div className="st-btn-row">
            <ShareStateButton state={f} />
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => { reset(); setImported(null); setLocal(null); }}>
              Reset form
            </button>
          </div>
        </div>

        <div className="st-col st-sticky">
          <h2 className="st-h">Live previews</h2>
          <p className="st-note">
            Mock-ups with generic styling, last checked {LIMITS.lastVerified}. Platforms change their cards and may rewrite your text.
          </p>
          <Tabs
            label="Preview type"
            items={[
              {
                id: "google",
                label: "Google",
                content: (
                  <div className="st-col">
                    <label className="st-check">
                      <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
                      <span>Dark results page</span>
                    </label>
                    <SerpPreview url={r.canonical} title={f.title} description={f.description} device="desktop" dark={dark} measurer={measurer} showTruncation />
                    <SerpPreview url={r.canonical} title={f.title} description={f.description} device="mobile" dark={dark} measurer={measurer} />
                  </div>
                ),
              },
              {
                id: "facebook",
                label: "Facebook / LinkedIn",
                content: (
                  <div className="st-col">
                    <FacebookCard d={social} />
                    <FacebookCard d={social} variant="linkedin" />
                  </div>
                ),
              },
              { id: "x", label: "X", content: <XCard d={xData} /> },
              { id: "chat", label: "Slack / Discord / WhatsApp", content: <UnfurlCard d={social} /> },
            ]}
          />
        </div>
      </div>

      <section className="st-col" aria-labelledby="st-img-h">
        <h2 id="st-img-h" className="st-h">Open Graph image checker</h2>
        <div className="st-row">
          <label className="tk-btn tk-btn-ghost">
            Choose a local image
            <input type="file" accept="image/*" className="tk-sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {local && (
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => setLocal(null)}>
              Use the og:image URL instead
            </button>
          )}
        </div>
        <p className="st-note">Local files stay on your device and are only used for the previews and this check; they are never put in the generated tags or share links.</p>
        <OgImageChecker
          src={ogImageSrc}
          bytes={local?.bytes ?? 0}
          fileName={local?.name ?? ""}
          onUseSize={(w, h) => patch({ ogImageWidth: String(w), ogImageHeight: String(h) })}
        />
      </section>

      <section className="st-col" aria-labelledby="st-out-h">
        <h2 id="st-out-h" className="st-h">Generated code</h2>
        <SelectInput label="Output format" value={flavour} onChange={(v) => setFlavour(v as Flavour)} options={FLAVOURS.map((x) => ({ value: x.value, label: x.label }))} />
        <OutputBlock code={code} language={flavourInfo.label} fileName={flavourInfo.file} mime={flavour === "html" ? "text/html" : "text/plain"} />
        <h3 className="st-h">Checks</h3>
        <Issues issues={issues} empty="Everything looks good." />
      </section>
    </div>
  );
}
