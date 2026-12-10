"use client";

import { CodeBlock } from "#shared/ui";
import { downloadText } from "#shared/core";

export default function OutputBlockBody({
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
    <CodeBlock
      code={code || "(nothing to output yet)"}
      language={language}
      wrap
      actions={
        <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" disabled={!code} onClick={() => downloadText(code, fileName, mime)}>
          Download
        </button>
      }
    />
  );
}
