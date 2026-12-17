// Real pixel sizes of local media (content/media-dims.json), for width/height attributes.
// No fs, so client components can use it too.
import DIMS_JSON from "@/content/media-dims.json";
const DIMS = DIMS_JSON as unknown as Record<string, [number, number]>;
export function mediaDims(src?: string | null): { width?: number; height?: number } {
  const d = src ? DIMS[src] : undefined;
  return d ? { width: d[0], height: d[1] } : {};
}
