import type { ViewerLocation } from "@/constants/rwanda-sectors";

export const VIEWER_LOC_KEY = "hwa-viewer-loc";

export function getViewerLocation(): ViewerLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(VIEWER_LOC_KEY);
    return raw ? (JSON.parse(raw) as ViewerLocation) : null;
  } catch { return null; }
}

export function saveViewerLocation(loc: ViewerLocation): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(VIEWER_LOC_KEY, JSON.stringify(loc));
}
