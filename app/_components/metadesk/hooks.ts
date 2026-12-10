"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useLocalState } from "#shared/ui";
import { arialMeasurer, canvasMeasurer, type Measurer } from "../../../lib/metadesk/serp";
import { decodeState } from "../../../lib/metadesk/share";

/**
 * Form state that persists in localStorage and can be restored from a share link (#s=...).
 * Only keys present in `defaults` are accepted from the link, and only values of the same type.
 */
export function useToolState<T extends object>(
  key: string,
  defaults: T,
): [T, (patch: Partial<T>) => void, () => void] {
  const [stored, setStored] = useLocalState<Partial<T>>(key, {});
  const state = useMemo(() => ({ ...defaults, ...stored }), [defaults, stored]);

  const patch = useCallback((p: Partial<T>) => setStored((prev) => ({ ...prev, ...p })), [setStored]);
  const reset = useCallback(() => setStored({}), [setStored]);

  useEffect(() => {
    const m = /^#s=(.+)$/.exec(window.location.hash);
    if (!m) return;
    const incoming = decodeState(m[1]);
    if (!incoming) return;
    const accepted: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(incoming)) {
      if (k in defaults && typeof v === typeof (defaults as Record<string, unknown>)[k]) accepted[k] = v;
      else if (k in defaults && Array.isArray(v) && Array.isArray((defaults as Record<string, unknown>)[k])) accepted[k] = v;
    }
    setStored(accepted as Partial<T>);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [state, patch, reset];
}

/** Real canvas text metrics after mount; Arial estimate on the server and first paint. */
let clientMeasurer: Measurer | null | undefined;
const noSubscribe = () => () => {};
function getClientMeasurer(): Measurer {
  if (clientMeasurer === undefined) clientMeasurer = canvasMeasurer();
  return clientMeasurer ?? arialMeasurer;
}
export function useMeasurer(): Measurer {
  return useSyncExternalStore(noSubscribe, getClientMeasurer, () => arialMeasurer);
}
